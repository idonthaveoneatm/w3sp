import { list } from "./providers/!init"

export function configure(base: string) {
    const titles = list.map(provider => {
        if(provider.disabled)
            return ""
        return `${provider.fields ? `<div style="display: flex;flex-direction: column;gap: 5px">` : ""}<div style="display: flex; flex-direction: row; gap: 3px">
            <input type="checkbox" name="${provider.name}">
            <label for="${provider.name}">use ${provider.label}</label>
        </div>${provider.fields ? `<div style="padding-left: 10px;display: flex;flex-direction: column;gap: 5px">
                ${provider.fields.map((field: { name: string, label: string, placeholder?: string, type: string }) => {
                if(field.type === "checkbox"){
                    return `<div style="display: flex;flex-direction: row; gap: 3px">
                            <input type="checkbox" name="${field.name}">
                            <label for="${field.name}">${field.label}</label>
                        </div>`
                }
                if(field.type === "input"){
                    return `<input style="width: 100%" type="text" name="${field.name}" placeholder="${field.label}: ${field.placeholder}">`
                }
            }).join("")}</div></div>` : ""}`
    })
    return `<!DOCTYPE html>
<html>
    <head>
        <title>Configure</title>
    </head>
    <body style="display: flex; flex-direction: column; gap: 10px">
        <h1>W3SP</h1>
        <form id="configure" style="display: flex; flex-direction: column; gap: 10px">
            <input type="text" name="tmdb" placeholder="tmdb key here">
            ${titles.join("")}
            <input type="button" id="submit" name="_submit" value="Generate URL">
        </form>
        <div id="url" style="text-wrap: nowrap;overflow: hidden"></div>
        <script>
            const form = document.getElementById('configure')
            const submit = document.getElementById('submit')
            const configDiv = document.getElementById('url')

            submit.onclick = async function() {
                var inputs = {}
                for(const inp of form.elements){
                    if(inp.name === "_submit")
                        continue

                    inputs[inp.name] = inp.type === "checkbox" ? inp.checked : inp.value
                }
                const response = await fetch('/generate', {
                    method: "POST",
                    headers: {"Content-Type": "application/json"},
                    body: JSON.stringify(inputs)
                });
                const json = await response.json();

                configDiv.innerHTML = json.success ? "`+ base +`/"+json.config+"/manifest.json" : json.message;
            }
        </script>
    </body>
</html>`
}