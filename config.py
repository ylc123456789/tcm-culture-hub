import os
from openai import OpenAI

# 数据库配置
basedir = os.path.abspath(os.path.dirname(__file__))
SQLALCHEMY_DATABASE_URI = 'sqlite:///' + os.path.join(basedir, 'database.db')

# JWT 配置
JWT_SECRET_KEY = 'your_secret_key'  # 生产环境需更换更安全的密钥

client = OpenAI(api_key="sk-6b2c67a266834cb7a373f5ee07f510ba", base_url="https://api.deepseek.com")