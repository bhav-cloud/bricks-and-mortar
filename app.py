from flask import Flask, render_template

app = Flask(__name__)


@app.route("/")
def home():
    return render_template("index.html", active="home")


@app.route("/estimate")
def estimate():
    return render_template("estimate.html", active="estimate")


@app.route("/order")
def order():
    return render_template("order.html", active="order")


@app.route("/dashboard")
def dashboard():
    return render_template("admin.html", active="dashboard")


if __name__ == "__main__":
    app.run(debug=True, port=5050)
