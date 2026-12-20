// require express
const express = require("express");
const cors = require("cors");
// app create
const app = express();

const bodyParser = require('body-parser');

// create path
const path = require("path");

//use json
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(cors());



const AuthRouter = require("./routes/authRouter");
const permissionRoute = require('./routes/permissionRouter');
const getUserAllPermissionRouter = require("./routes/getUserAllPermissionRoute");
const roleRouter = require("./routes/roleRouter");
const rolesAssignToUser = require("./routes/userRoleAssignRouter");
const departmentRouter = require("./routes/departmentRoute");
const semesterRouter = require("./routes/semesterRouter");
const courseRouter = require("./routes/courseRouter");
const studentRouter = require("./routes/studentRouter");
const teacherRouter = require("./routes/teachersRouter");
const courseAssignmentRouter = require("./routes/courseAssignmentRouter");
const marksRoute = require("./routes/marksRouter");
const semesterResultRoute = require("./routes/semesterResultRouter");
const studentPromotionRoute = require("./routes/studentPromotionRoute");

app.use("/auth", AuthRouter);
app.use('/permission', permissionRoute);
app.use('/userPermission', getUserAllPermissionRouter);
app.use('/role', roleRouter);
app.use('/user', rolesAssignToUser);
app.use('/department', departmentRouter);
app.use('/semester', semesterRouter);
app.use('/course', courseRouter);
app.use('/student', studentRouter);
app.use('/teacher', teacherRouter);
app.use("/courseAssignment", courseAssignmentRouter);
app.use("/marks", marksRoute);
app.use("/semesterResult", semesterResultRoute);
app.use("/studentPromotion", studentPromotionRoute);

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "EduResult Backend is running"
    });
});
/*app.use(express.static(
    path.join(__dirname, "../frontend/dist")
));
app.get("/{*splat}", (req, res) => {
    res.sendFile(
        path.join(__dirname, "../frontend/dist/index.html")
    );
});*/
module.exports = app;
