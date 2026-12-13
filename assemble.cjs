const fs = require("fs"),
  read = (f) => fs.readFileSync("ui/" + f, "utf8");
fs.writeFileSync(
  "assets/index.html",
  read("shell.html")
    .replace(
      "<head>",
      "<head>\n<!--\n" + read("OFL.txt").replace(/--/g, "- -") + "\n-->",
    )
    .split("</body>")[0]
    .replace(
      "</style>",
      "@font-face{font-family:Kufi;src:url(data:font/ttf;base64," +
        fs.readFileSync("ui/kufi.ttf").toString("base64") +
        ") format('truetype');font-weight:100 900;font-display:block}button,input,select,textarea{font-family:inherit}" +
        read("navigation.css") + read("blue.css") + read("sim.css") + "</style>",
    ) +
    "<script>\nconst logo=" +
    JSON.stringify(read("mark.svg")) +
    ";\n" +
    [
      "blue",
      "math",
      "app",
      "views",
      "plan",
      "tools",
      "files",
      "upgrade",
      "money",
      "tour",
      "sim",
    ]
      .map((n) => read(n + ".js"))
      .join("\n") +
    "\nrefresh();</script></body></html>",
);
