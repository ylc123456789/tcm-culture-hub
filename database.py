from datetime import datetime

from flask_bcrypt import Bcrypt
from flask_sqlalchemy import SQLAlchemy
from flask import jsonify
import json
import csv
from fuzzywuzzy import fuzz

# 创建数据库对象，但不初始化 Flask
db = SQLAlchemy()
bcrypt = Bcrypt()


# 定义模型
class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    password = db.Column(db.String(120), unique=False, nullable=False)
    height = db.Column(db.Integer, unique=False, nullable=True)
    weight = db.Column(db.Integer, unique=False, nullable=True)
    age = db.Column(db.Integer, unique=False, nullable=True)
    role = db.Column(db.String(80), unique=False, nullable=False, default='client')

    def __repr__(self):
        return f"<User {self.username}>"


class Marker(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    lat = db.Column(db.Float, nullable=False)
    lng = db.Column(db.Float, nullable=False)
    require_num = db.Column(db.Integer, nullable=False, default=0)

    def __repr__(self):
        return f"<Marker {self.lat, self.lng}>"


class Area(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    type = db.Column(db.String(80), unique=True, nullable=False)
    coordinates = db.Column(db.String, nullable=False)  # 存储为 JSON 字符串

    def __repr__(self):
        return f"<Area {self.type, self.coordinates}>"


class Worker(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(80), unique=True, nullable=False)
    lat = db.Column(db.Float, nullable=False)
    lng = db.Column(db.Float, nullable=False)
    status = db.Column(db.String(80), unique=True, nullable=False)

    def __repr__(self):
        return f"<Worker {self.name, self.state}>"


class Prescription(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String, nullable=False)
    constitute = db.Column(db.String, nullable=False)
    action = db.Column(db.String, nullable=False)
    indication = db.Column(db.String, nullable=False)
    constituteNumber = db.Column(db.Integer, nullable=False)

    def __repr__(self):
        return f"<Prescription {self.name, self.constitute, self.function}>"


class ChinesePrescription(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String, nullable=False)
    constitute = db.Column(db.String, nullable=False)
    action = db.Column(db.String, nullable=False)
    indication = db.Column(db.String, nullable=False)
    constituteNumber = db.Column(db.Integer, nullable=False)

    def __repr__(self):
        return f"<Chinese Prescription {self.name, self.constitute, self.function}>"


class Herb(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String, nullable=False)
    category = db.Column(db.String, nullable=False)
    origin = db.Column(db.String, nullable=False)
    production_regions = db.Column(db.String, nullable=False)
    properties = db.Column(db.String, nullable=False)
    functions = db.Column(db.String, nullable=False)
    image = db.Column(db.String, nullable=True)
    relate_prescription = db.Column(db.String, nullable=False)  # 存储为 JSON 字符串
    classification = db.Column(db.String, nullable=True)

    def __repr__(self):
        return f"<Herb {self.name, self.category, self.origin}>"


class ChineseHerb(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String, nullable=False)
    category = db.Column(db.String, nullable=False)
    origin = db.Column(db.String, nullable=False)
    production_regions = db.Column(db.String, nullable=False)
    properties = db.Column(db.String, nullable=False)
    functions = db.Column(db.String, nullable=False)
    image = db.Column(db.String, nullable=True)
    relate_prescription = db.Column(db.String, nullable=False)  # 存储为 JSON 字符串
    classification = db.Column(db.String, nullable=True)

    def __repr__(self):
        return f"<Chinese Herb {self.name, self.category, self.origin}>"

class ChatHistory(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, nullable=False)
    content = db.Column(db.Text, nullable=False)
    role = db.Column(db.Enum('user', 'assistant'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "content": self.content,
            "role": self.role,
            "created_at": self.created_at.isoformat(),
        }

# Herb Quiz score
class Rank(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String, nullable=False)
    accuracy = db.Column(db.Integer, nullable=False)
    time = db.Column(db.Integer, nullable=False)    # 做题次数
    totalTime = db.Column(db.Integer, nullable=False)   # 做题用时
    def __repr__(self):
        return f"<Rank {self.username}>"

# Prescription Quiz score
class Score(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String, nullable=False)
    accuracy = db.Column(db.Integer, nullable=False)
    time = db.Column(db.Integer, nullable=False)    # 做题次数
    totalTime = db.Column(db.Integer, nullable=False)  # 做题用时
    def __repr__(self):
        return f"<Score {self.username}>"

class Image(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    imageUrl_en = db.Column(db.String, nullable=False)
    imageUrl_zh = db.Column(db.String, nullable=False)

    def __repr__(self):
        return f"<Image {self.imageUrl}>"

# 初始化数据库并插入默认数据
def init_db(app):
    with app.app_context():
        db.create_all()
        # 避免重复插入
        if not User.query.first():
            default_users = [
                User(username="Admin", password="$2b$12$FeqB4xc26Krjgis.11iVy./elyAnsTHsXmmAFK.QRDlU9JsxzVDfq",
                     role='admin'),
                User(username="Client", password="$2b$12$FeqB4xc26Krjgis.11iVy./elyAnsTHsXmmAFK.QRDlU9JsxzVDfq"),
            ]
            db.session.add_all(default_users)
            db.session.commit()
            print("默认用户数据已插入！")

        if not Marker.query.first():
            default_markers = [
                Marker(lat=39.8768, lng=116.4770, require_num=2),
                Marker(lat=39.8843, lng=116.4822, require_num=1),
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
            ]
            db.session.add_all(default_areas)
            db.session.commit()
            print("默认区域数据已插入！")

        if not Worker.query.first():
            default_workers = [
                Worker(name="张三", lat=39.877, lng=116.476, status="清扫中"),
                Worker(name="李四", lat=39.879, lng=116.480, status="待命"),
            ]
            db.session.add_all(default_workers)
            db.session.commit()
            print("默认工人数据已插入！")

        if not Prescription.query.first():
            # 打开CSV文件
            with open('herbs_data.csv', mode='r', newline='', encoding='utf-8') as file:
                reader = csv.reader(file)
                # 遍历每一行
                for row in reader:
                    constituteNumber = len(row[1].split(';'))
                    pre = Prescription(name=row[0], constitute=row[1], action=row[2], indication=row[3],
                                       constituteNumber=constituteNumber)
                    db.session.add(pre)
                    db.session.commit()
            print("默认en处方数据已插入")

        if not ChinesePrescription.query.first():
            # 打开CSV文件
            with open('chinese_herbs_data.csv', mode='r', newline='', encoding='utf-8') as file:
                reader = csv.reader(file)
                # 遍历每一行
                for row in reader:
                    constituteNumber = len(row[1].split(';'))
                    pre = ChinesePrescription(name=row[0], constitute=row[1], action=row[2], indication=row[3],
                                              constituteNumber=constituteNumber)
                    db.session.add(pre)
                    db.session.commit()
            print("默认ch处方数据已插入")

        if not Herb.query.first():
            with open('Updated_Constitutes_Data.csv', mode='r', newline='', encoding='utf-8') as file:
                reader = csv.reader(file)
                for row in reader:
                    prescriptions = Prescription.query.all()
                    relate = []
                    for prescription in prescriptions:
                        cons = prescription.constitute
                        result = cons.split(';')
                        stander_result = [item.strip().lower() for item in result]
                        stander_name = row[0].strip().lower()
                        if stander_name in stander_result:
                            relate.append(prescription.id)
                    relate_json = json.dumps(relate)
                    herb = Herb(name=row[0], category=row[1], origin=row[2], production_regions=row[3],
                                properties=row[4], functions=row[5], image=row[6], relate_prescription=relate_json,
                                classification=row[7])
                    db.session.add(herb)
                    db.session.commit()
                print("默认en药品已插入")

        if not ChineseHerb.query.first():
            with open('chinese_constitutes_data_updated.csv', mode='r', newline='', encoding='utf-8') as file:
                reader = csv.reader(file)
                for row in reader:
                    prescriptions = ChinesePrescription.query.all()
                    relate = []
                    for prescription in prescriptions:
                        cons = prescription.constitute
                        result = cons.split(';')
                        stander_result = [item.strip().lower() for item in result]
                        stander_name = row[0].strip().lower()
                        # 模糊匹配
                        for item in stander_result:
                            # 使用 fuzz.ratio 计算相似度（0-100）
                            similarity = fuzz.ratio(stander_name, item)
                            if similarity >= 80:  # 设置相似度阈值（例如 80）
                                relate.append(prescription.id)
                                break  # 如果匹配成功，跳出循环
                    relate_json = json.dumps(relate)
                    herb = ChineseHerb(name=row[0], category=row[1], origin=row[2], production_regions=row[3],
                                       properties=row[4], functions=row[5], image=row[6],
                                       relate_prescription=relate_json, classification=row[7])
                    db.session.add(herb)
                    db.session.commit()
                print("默认ch药品已插入")
