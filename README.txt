RUN STEPS:

1. ML SERVICE
cd ml-service
pip install flask scikit-learn
python app.py

2. BACKEND
cd backend
npm init -y
npm install express cors axios
node server.js

3. FRONTEND
Use create-react-app OR Vite, replace App.js with given file
npm install axios
npm start
