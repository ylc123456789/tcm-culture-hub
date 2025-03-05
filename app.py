from flask import Flask, send_from_directory
from flask_bcrypt import Bcrypt
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from database import db, init_db
from routes import area_route
from routes.area_route import area_bp
from routes.marker_route import marker_bp
from routes.user_route import user_bp
from routes.worker_route import worker_bp
from routes.algorithm_route import algorithm_bp
from routes.prescription_route import prescription_dp
from routes.herb_route import herb_dp

app = Flask(__name__, static_folder='static', template_folder='templates')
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
app.register_blueprint(prescription_dp)
app.register_blueprint(herb_dp)

@app.route('/')
def index():
    return send_from_directory('templates', 'index.html')

if __name__ == '__main__':
    app.run(debug=True)