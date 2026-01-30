import os
import sqlite3
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash

app = Flask(__name__, static_folder='.')
CORS(app)

def init_db():
    conn = sqlite3.connect('shopeasy.db')
    cursor = conn.cursor()
    cursor.execute('''CREATE TABLE IF NOT EXISTS users 
        (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT UNIQUE, password TEXT, role INTEGER DEFAULT 0)''')
    cursor.execute('''CREATE TABLE IF NOT EXISTS orders 
        (id INTEGER PRIMARY KEY AUTOINCREMENT, customer_name TEXT, total REAL, items TEXT, date TIMESTAMP DEFAULT CURRENT_TIMESTAMP)''')
    
    # Create Admin if not exists
    cursor.execute("SELECT * FROM users WHERE username='admin'")
    if not cursor.fetchone():
        cursor.execute("INSERT INTO users (username, password, role) VALUES (?, ?, ?)",
                        ('admin', generate_password_hash('admin123'), 1))
    conn.commit()
    conn.close()

# Route to serve the HTML file
@app.route('/')
def entry_point():
    # If your main file is index.html, change 'auth.html' to 'index.html'
    return send_from_directory('.', 'auth.html')

# Route to serve JS, CSS, and Images
@app.route('/<path:path>')
def serve_static(path):
    return send_from_directory('.', path)

@app.route('/login', methods=['POST'])
def login():
    data = request.json
    conn = sqlite3.connect('shopeasy.db')
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE username = ?", (data['username'],))
    user = cursor.fetchone()
    conn.close()

    if user and check_password_hash(user[2], data['password']):
        return jsonify({"status": "success", "username": user[1], "role": user[3]})
    return jsonify({"status": "error", "message": "Invalid Username or Password"}), 401

@app.route('/place-order', methods=['POST'])
def place_order():
    data = request.json
    try:
        conn = sqlite3.connect('shopeasy.db')
        cursor = conn.cursor()
        cursor.execute("INSERT INTO orders (customer_name, total, items) VALUES (?, ?, ?)",
                       (data['customer_name'], data['total'], data['items']))
        conn.commit()
        conn.close()
        return jsonify({"status": "success"})
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

if __name__ == '__main__':
    init_db()
    # CRITICAL FOR RENDER: Get the PORT from environment variables
    port = int(os.environ.get("PORT", 10000))
    # CRITICAL FOR RENDER: Host must be '0.0.0.0'
    app.run(host='0.0.0.0', port=port)