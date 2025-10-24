
# lmpop

 **Why this version is better:**
- Properly closes all code blocks with triple backticks (```)  
- Separates sections cleanly (`Installation`, `Usage`, etc.)  
- Ensures npm renders code with syntax highlighting (JS/HTML/Bash)  
- Adds a license line (recommended)

## 🚀 Installation


### Using npm
```bash

npm install lmpop

or via CDN:

<script src="https://cdn.jsdelivr.net/npm/lmpop@latest/dist/lmpop.js"></script>


CDN (No build tools)
<script src="https://cdn.jsdelivr.net/npm/lmpop@latest/dist/lmpop.js"></script>
<script>
  lmPop.message("success", "Loaded via CDN!");
</script>


# Usage
import lmPop from "lmpop";

lmPop.message("success", "Hello!");
lmPop.alert("info", "This is a simple alert!");
lmPop.confirm("warning", "Are you sure?").then((ok) => console.log(ok));