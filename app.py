from flask import Flask, jsonify, send_from_directory

app = Flask(__name__, static_folder='static', template_folder='templates')

@app.route('/')
def serve():
    return send_from_directory('templates', 'index.html')

@app.route('/')
def hello_world():  # put application's code here
    return 'Ciallo～(∠・ω< )⌒★ TOGAWA Group'


if __name__ == '__main__':
    app.run()

@app.route('/api/data')
def get_data():
    return jsonify({"message": "Hello from Flask!"})
