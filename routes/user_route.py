from flask import Blueprint, jsonify, request
from flask_bcrypt import Bcrypt
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from database import db, User
from config import client

user_bp = Blueprint('user', __name__, url_prefix='/api')

bcrypt = Bcrypt()

@user_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')

    if not username or not password:
        return jsonify({"msg": "用户名和密码不能为空"}), 400

    existing_user = User.query.filter_by(username=username).first()
    if existing_user:
        return jsonify({"msg": "用户名已存在"}), 400

    hashed_password = bcrypt.generate_password_hash(password).decode('utf-8')
    new_user = User(username=username, password=hashed_password)
    db.session.add(new_user)
    db.session.commit()

    return jsonify({"msg": "注册成功"}), 201

@user_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')

    if not username or not password:
        return jsonify({"msg": "用户名和密码不能为空"}), 400

    user = User.query.filter_by(username=username).first()
    if not user or not bcrypt.check_password_hash(user.password, password):
        return jsonify({"msg": "用户名或密码错误"}), 401

    access_token = create_access_token(identity=username)
    return jsonify(access_token=access_token), 200

@user_bp.route('/profile', methods=['GET'])
@jwt_required()
def profile():
    current_user = get_jwt_identity()
    return jsonify({"msg": f"欢迎 {current_user}，这是你的个人信息"}), 200

@user_bp.route('/user/info', methods=['GET'])
@jwt_required()
def user_info():
    current_user = get_jwt_identity()
    user = User.query.filter_by(username=current_user).first()
    data = {
        "id": user.id,
        "username": user.username,
        "height": user.height,
        "weight": user.weight,
        "age": user.age,
        "role": user.role,
    }
    return jsonify({
        "code": 0,
        "data": data,
        "message": "Success"
        }), 200

@user_bp.route('/user/info', methods=['PUT'])
@jwt_required()
def update_info():
    data = request.get_json()
    username = get_jwt_identity()
    height = data.get('height')
    weight = data.get('weight')
    age = data.get('age')
    user = User.query.filter_by(username=username).first()
    user.height = height
    user.weight = weight
    user.age = age
    db.session.commit()
    user = User.query.filter_by(username=username).first()
    data = {
        "id": user.id,
        "username": user.username,
        "height": user.height,
        "weight": user.weight,
        "age": user.age,
    }
    return jsonify({
        "code": 0,
        "data": data,
        "message": "Profile updated successfully!"
    }), 200

@user_bp.route('/health-suggestion', methods=['POST'])
def health_suggestion():
    data = request.get_json()
    lang = data.get('lang')
    month = data.get('month')
    age = data.get('age')
    weight = data.get('weight')
    height = data.get('height')

    if lang == 'en':
        dic = {
            1: "January", 2: "February", 3: "March", 4: "April", 5: "May", 6: "June", 7: "July", 8: "August",
            9: "September", 10: "October", 11: "November", 12: "December",
        }
        month = dic.get(month)
        messages = [{
            "role": "assistant",
            "content": f"Suppose you are a Chinese medicine health expert, I have a user here, age is {age} years "
                       f"old, height is {height}cm, weight is {weight}kg, the current is {month}, please give "
                       f"conditioning suggestions, note, just reply to the suggestion, the number of words does not "
                       f"exceed 150 words, in english"
        }]
    else:
        messages = [{
            "role": "assistant",
            "content": f"假设你是一个中药养生专家，我这里有个用户，年龄{age}岁，身高{height}cm，体重{weight}kg，当前是{month}月，"
                       f"请给出调理建议，注意，只需回复建议就可以，字数不超过150字"
        }]

    response = client.chat.completions.create(
        model="deepseek-chat",
        messages=messages
    )
    response_message = response.choices[0].message.content
    return jsonify({
        "suggestion": response_message
    }), 200
