import os

class Settings:
    PROJECT_NAME: str = "IPL 2026 Auction API"
    MYSQL_URL: str = os.environ.get("MYSQL_URL", "mysql+pymysql://ipl_user:ipl_password@localhost:3306/ipl_auction")
    API_V1_STR: str = "/api/v1"

settings = Settings()
