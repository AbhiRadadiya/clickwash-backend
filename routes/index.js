const app = require("express")();
const env = require("../config/env.config");

app.get("/", (req, res) => res.send(`Welcome to ${env.PROJECT_NAME} APIs!`));

app.use("/role", require("./role.routes"));
app.use("/vehicles", require("./vehicle.routes"));
app.use("/vehicle-types", require("./vehicleType.routes"));
app.use("/user", require("./user.routes"));
app.use("/upload", require("./upload.routes"));
app.use("/contactus", require("./contactus.routes"));
app.use("/service-categories", require("./serviceCategory.routes"));
app.use("/services", require("./service.routes"));
app.use("/service-items", require("./serviceItem.routes"));
app.use("/addons", require("./addon.routes"));
app.use("/time-slots", require("./timeSlot.routes"));
app.use("/bookings", require("./booking.routes"));
app.use("/orders", require("./order.routes"));

module.exports = app;
