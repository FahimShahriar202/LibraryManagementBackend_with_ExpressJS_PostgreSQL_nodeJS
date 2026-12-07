import express, { type Request, type Response } from "express";
import cors from "cors";
import authRouter from "./modules/auth/auth.routes";
import bookRouter from "./modules/books/book.routes";
import globalErrorHandler from "./middlewares/globalErrorHandler";

const app = express();


//middlewares
app.use(cors({origin: "http://localhost:3000/"})); //middleware a app.use() eta used hobe. eta use korsi react.JS er jonno

app.use(express.json());
app.use(express.urlencoded({extended: true}));


app.get("/", (req:Request, res: Response)=>{
    res.send("Hello world!!!")

});

//auth function executed
app.use("/api/auth", authRouter);

//book function executed
app.use("/api/book", bookRouter);

//error 404 page not found:
app.use((req,res, next)=>{
    const error = new Error(`Error 404 Page ${req.originalUrl} Not Found`);
    error.statusCode = 404;
    next(error);
});

//Global errors handled
app.use(globalErrorHandler);


export default app;