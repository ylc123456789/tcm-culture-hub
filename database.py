import os
from flask_sqlalchemy import SQLAlchemy
from flask import jsonify
import json

# 获取项目根目录
BASE_DIR = os.path.abspath(os.path.dirname(__file__))

# 定义数据库路径
DATABASE_URI = f"sqlite:///{os.path.join(BASE_DIR, 'database.db')}"

# 创建数据库对象，但不初始化 Flask
db = SQLAlchemy()

# 定义模型
class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)

    def __repr__(self):
        return f"<User {self.username}>"

class Marker(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    lat = db.Column(db.Float, nullable=False)
    lng = db.Column(db.Float, nullable=False)

    def __repr__(self):
        return f"<Marker {self.lat, self.lng}>"

class Area(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    type = db.Column(db.String(80), unique=True, nullable=False)
    coordinates = db.Column(db.String, nullable=False)  # 存储为 JSON 字符串


# 初始化数据库并插入默认数据
def init_db(app):
    with app.app_context():
        db.create_all()

        # 避免重复插入
        if not User.query.first():
            default_users = [
                User(username="Bicheng Li", email="bicheng.li@ucdconnect.ie"),
                User(username="Yuchen Duan", email="yuchen.duan@ucdconnect.ie"),
                User(username="Yilin Chen", email="yilin.chen@ucdconnect.ie"),
                User(username="Ziqi Gao", email="ziqi.gao@ucdconnect.ie"),
                User(username="Haochen Ma", email="haochen.ma@ucdconnect.ie"),
                User(username="Jiayi Yang", email="jiayi.yang@ucdconnect.ie"),
            ]
            db.session.add_all(default_users)
            db.session.commit()
            print("默认用户数据已插入！")

        if not Marker.query.first():
            default_markers = [
                Marker(lat=39.8768, lng=116.4770),
                Marker(lat=39.8843, lng=116.4822),
            ]
            db.session.add_all(default_markers)
            db.session.commit()
            print("默认标记数据已插入！")

        if not Area.query.first():
            default_areas = [
                Area(type="polygon", coordinates=json.dumps([[39.8704, 116.4716], [39.8781, 116.4715],
                                                             [39.8781, 116.4772], [39.8749, 116.4797],
                                                             [39.8745, 116.4831], [39.8728, 116.4828],
                                                             [39.8702, 116.4797]])),
                Area(type="rectangle", coordinates=json.dumps([[39.87, 116.46], [39.88, 116.48]]))
            ]
            db.session.add_all(default_areas)
            db.session.commit()
            print("默认区域数据已插入！")
