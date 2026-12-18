import express, { type Express, type Request, type Response } from 'express';
import cors from "cors";
import "dotenv/config";

const app: Express = express();

app.use(cors());
app.use(express.json());


app.get('/', (req: Request, res: Response) => {
    res.send('Server Running!');
});


export default app;