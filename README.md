# W3SP
**Educational project I completed on to understand typescript at a deeper level, learn SQL, and simple webscraping.**

This is a simple Stremio addon that takes a list of provider modules and resolves each module that is both enabled on the backend and from the configuration being provided. The configuration page is located `/configure` and is built on initial launch based on the providers enabled. Providers are able to add their own unique fields to the addon that create inputs in the submission form.

Providers export:
```ts
module.exports = {
    name: "Name", // Back end name
    label: "Label", // Label display on configure page
    disabled: false, // Backend disable
    fields: [
        { // Placeholder is for input and currently I know these work for checkbox and input types
            name: "Name",
            label: "Label",
            placeholder: "",
            required: true,
            type: "input"
        }
    ],
}
```
The layout for a configuration is `[domain]/[encrypted configuration]/manifest.json`. If I wanted to in the future I would move away from configuration in the URL and move towards encrypted uuid:password configurations stored on the server. This would solve the issue of the length limit being reached for importing an addon. It would also mean you can only decrypt the addon if you have secret, uuid, and password.

You can find an example of the `.env` in `.env.example`. The secret and base are both required before you start up.

## Deployment
Using Docker you can build the project.
```
git clone https://github.com/idonthaveoneatm/w3sp.git
cd w3sp
cp .env.example .env
```
Edit `.env` with your variables.
```
docker compose build
docker compose up
```
## AI Disclosure
AI was utilized in the construction of the `Dockerfile` specifically the python installation line.

## Credits
- [AIOStreams](https://aiostreams.org) - Understanding configuration encryption/decryption
- [NuvioStreamsAddon](https://github.com/tapframe/NuvioStreamsAddon) - Understanding configuration page and provider flow.
- Claude - Dockerfile python