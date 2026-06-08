require('dotenv').config();

const app = require('./app');

const port = process.env.PORT || 3001;

// Start server
app.listen(port, () => console.log('Backend running on http://localhost:' + port));
