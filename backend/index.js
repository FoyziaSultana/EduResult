
/* const app = require("./app");
require("./config/dbconnect");

module.exports = app;  */

require("dotenv").config();
const app = require ("./app");
const config = require ("./config/serverport");
const PORT = config.app.port;
require("./config/dbconnect");

app.listen(PORT, ()=>
{
    console.log(`Server is running at at http://localhost:${PORT}`);
});
module.exports = app;