import os

# 数据库配置
basedir = os.path.abspath(os.path.dirname(__file__))
DATABASE_URI = 'sqlite:///' + os.path.join(basedir, 'app.db')

# JWT 配置
JWT_SECRET_KEY = 'your_secret_key'  # 生产环境需更换更安全的密钥