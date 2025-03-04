from flask import Flask
from flask_cors import CORS
from database import db
from routes.area_route import area_bp
from routes.marker_route import marker_bp
from routes.user_route import user_bp
from routes.worker_route import worker_bp

def create_app():
    app = Flask(__name__, static_folder='static', template_folder='templates')
    app.config.from_pyfile('config.py')  # 加载配置文件

    # 初始化数据库
    db.init_app(app)

    # 启用 CORS
    CORS(app, resources={r"/api/*": {"origins": "*"}})

    # 注册路由
    app.register_blueprint(area_bp)
    app.register_blueprint(marker_bp)
    app.register_blueprint(user_bp)
    app.register_blueprint(worker_bp)

    return app

if __name__ == '__main__':
    app = create_app()
    app.run(debug=True)