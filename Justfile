set shell := ["zsh", "-cu"]

default:
    @just --list

frontend-serve:
    miniserve rooms --index index.html --port 8080

backend-run:
    cd rooms-be && cargo run

backend-check:
    cd rooms-be && cargo check

backend-fmt:
    cd rooms-be && cargo fmt

backend-test:
    cd rooms-be && cargo test

dev:
    @echo "Run frontend and backend in separate terminals:"
    @echo "  just frontend-serve"
    @echo "  just backend-run"
