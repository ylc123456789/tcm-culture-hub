import os
from flask import Flask, send_from_directory, render_template
from flask_bcrypt import Bcrypt
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from database import db, init_db
from routes.area_route import area_bp
from routes.marker_route import marker_bp
from routes.user_route import user_bp
from routes.worker_route import worker_bp
from routes.algorithm_route import algorithm_bp
from routes.prescription_route import prescription_bp
from routes.herb_route import herb_bp
from routes.tcm_route import tcm_bp
from routes.AIchat_route import aichat_bp
from routes.admin_route import admin_bp
from routes.image_route import image_bp

app = Flask(__name__, static_folder='static',static_url_path='/static')
app.config.from_pyfile('config.py')  # 加载配置文件

# 初始化数据库
db.init_app(app)
bcrypt = Bcrypt(app)
jwt = JWTManager(app)
init_db(app)

# 启用 CORS
CORS(app, resources={r"/api/*": {"origins": "*"}})

# 注册路由
app.register_blueprint(area_bp)
app.register_blueprint(marker_bp)
app.register_blueprint(user_bp)
app.register_blueprint(worker_bp)
app.register_blueprint(algorithm_bp)
app.register_blueprint(prescription_bp)
app.register_blueprint(herb_bp)
app.register_blueprint(tcm_bp)
app.register_blueprint(aichat_bp)
app.register_blueprint(admin_bp)
app.register_blueprint(image_bp)



# ✅ 处理 Vue Router 的 history 模式，确保前端刷新不会 404
@app.route("/", defaults={"path": ""})
@app.route("/<path:path>")
def serve_vue_app(path):
    """ 处理 Vue 前端的 history 模式路由 """
    # 确保 API 请求不会被影响
    if path.startswith("api"):
        return "Not Found", 404

    # 让 Flask 返回 index.html，由 Vue Router 处理路由
    return send_from_directory("templates", "index.html")

# 使用 Flask 提供静态文件的 route
@app.route('/static/<path:filename>')
def serve_static(filename):
    return send_from_directory(os.path.join(app.root_path, 'static'), filename)

@app.route('/')
def index():
    return send_from_directory(app.static_folder, 'index.html')

if __name__ == '__main__':
    app.run(debug=True)
