const app = require("express")();
const env = require("../config/env.config");


app.get("/", (req, res) => res.send(`Welcome to ${env.PROJECT_NAME} APIs!`));

app.use("/role", require("./role.routes"));
app.use("/vehicles", require("./vehicle.routes"));
app.use("/user", require("./user.routes"));
app.use("/upload", require("./upload.routes"));
app.use("/contactus", require("./contactus.routes"));
module.exports = app;