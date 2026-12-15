import app from "./index.js";

const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`Ready at http://localhost:${port}`);
});
