import { httpServerHandler } from "cloudflare:node";
import app from "./index.js";

const port = 4000;

app.listen(port);

export default httpServerHandler({ port });