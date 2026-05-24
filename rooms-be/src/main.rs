use std::{net::SocketAddr, path::PathBuf};

use anyhow::Context;
use axum::{Json, Router, response::IntoResponse, routing::get};
use serde::Serialize;
use tokio::{net::TcpListener, process::Command};
use tower_http::{services::ServeDir, trace::TraceLayer};
use tracing::{error, info, warn};

#[derive(Clone, Debug)]
struct AppConfig {
    http_bind: SocketAddr,
    static_dir: PathBuf,
    mqtt_bind: String,
    turn_bind: String,
    turn_realm: String,
}

#[derive(Debug, Serialize)]
struct HealthResponse {
    ok: bool,
    service: &'static str,
}

#[derive(Debug, Serialize)]
struct RuntimeResponse {
    mqtt_bind: String,
    turn_bind: String,
    turn_realm: String,
    static_dir: String,
}

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    init_tracing();

    let config = AppConfig {
        http_bind: "127.0.0.1:4000".parse().expect("valid bind address"),
        static_dir: PathBuf::from("../rooms"),
        mqtt_bind: "127.0.0.1:1883".to_string(),
        turn_bind: "0.0.0.0:3478".to_string(),
        turn_realm: "rooms.local".to_string(),
    };

    spawn_embedded_mqtt_broker(&config.mqtt_bind).await;
    spawn_turn_server(&config.turn_bind, &config.turn_realm).await;

    let app = Router::new()
        .route("/api/health", get(health))
        .route("/api/runtime", get(runtime))
        .nest_service(
            "/",
            ServeDir::new(&config.static_dir).append_index_html_on_directories(true),
        )
        .layer(TraceLayer::new_for_http())
        .with_state(config.clone());

    let listener = TcpListener::bind(config.http_bind)
        .await
        .with_context(|| format!("failed to bind http listener on {}", config.http_bind))?;

    info!("support-rs listening on http://{}", config.http_bind);
    info!("serving static frontend from {}", config.static_dir.display());

    axum::serve(listener, app)
        .with_graceful_shutdown(shutdown_signal())
        .await
        .context("http server failed")?;

    Ok(())
}

async fn health() -> impl IntoResponse {
    Json(HealthResponse {
        ok: true,
        service: "support-rs",
    })
}

async fn runtime(
    axum::extract::State(config): axum::extract::State<AppConfig>,
) -> impl IntoResponse {
    Json(RuntimeResponse {
        mqtt_bind: config.mqtt_bind,
        turn_bind: config.turn_bind,
        turn_realm: config.turn_realm,
        static_dir: config.static_dir.display().to_string(),
    })
}

async fn spawn_embedded_mqtt_broker(bind: &str) {
    let mut cmd = Command::new("rumqttd");
    cmd.arg("-b").arg(bind);

    match cmd.spawn() {
        Ok(_child) => info!("spawned rumqttd on {}", bind),
        Err(err) => warn!("mqtt broker not started: {}", err),
    }
}

async fn spawn_turn_server(bind: &str, realm: &str) {
    if try_spawn_turn("turn-server", bind, realm).await {
        return;
    }

    if try_spawn_turn("turn-rs", bind, realm).await {
        return;
    }

    warn!("turn server not started: neither `turn-server` nor `turn-rs` was available");
}

async fn try_spawn_turn(bin: &str, bind: &str, realm: &str) -> bool {
    let mut cmd = Command::new(bin);
    cmd.arg("--bind")
        .arg(bind)
        .arg("--realm")
        .arg(realm)
        .arg("--user")
        .arg("rooms:rooms-dev-password");

    match cmd.spawn() {
        Ok(_child) => {
            info!("spawned {} on {} (realm: {})", bin, bind, realm);
            true
        }
        Err(err) => {
            warn!("failed to spawn {}: {}", bin, err);
            false
        }
    }
}

async fn shutdown_signal() {
    if let Err(err) = tokio::signal::ctrl_c().await {
        error!("failed to install ctrl+c handler: {}", err);
    }
    info!("shutdown signal received");
}

fn init_tracing() {
    tracing_subscriber::fmt()
        .with_env_filter(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "support_rs=info,tower_http=info".into()),
        )
        .compact()
        .init();
}
