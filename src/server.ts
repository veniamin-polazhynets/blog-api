import "dotenv/config";
import { app } from "./app";
import { PORT } from "./config/config";

app.listen(PORT, () => console.log(`Server is running on PORT ${PORT}`));
