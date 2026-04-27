from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    secret_key: str = "dev-secret-key"
    app_password: str = "zenith"
    require_auth: bool = False

    database_url: str = "sqlite+aiosqlite:///./data/app.db"

    host: str = "127.0.0.1"
    port: int = 8000
    debug: bool = True

    # yt-dlp cookie auth — needed for YouTube bot-detection bypass.
    # Set ONE of these in .env:
    #   YTDLP_COOKIES_FROM_BROWSER=chrome   (or firefox, edge, brave, chromium)
    #   YTDLP_COOKIES_FILE=C:/path/to/cookies.txt
    ytdlp_cookies_from_browser: str = ""
    ytdlp_cookies_file: str = ""


settings = Settings()
