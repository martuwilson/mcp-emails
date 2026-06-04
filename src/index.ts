import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { emails } from "./emails.js";

const server = new McpServer({
  name: "mi-primer-mcp",
  version: "1.0.0"
});

//Tool 1: ver ultimos emails
server.tool(

    "leer_mails",
    "Muestra los últimos emails de la bandeja de entrada",
    {
        cantidad: z.number().describe("Cantidad de emails a mostrar")
    },
    async ({ cantidad }) => {

        const ultimosEmails = emails.slice(0, cantidad);
        const texto = ultimosEmails.map(e =>
      `[${e.date}] ${e.read ? "✓" : "🔵"} De: ${e.from}\nAsunto: ${e.subject}\n${e.body}`
    ).join("\n\n---\n\n");
        return {
            content: [
                {
                    type: "text",
                    text: texto
                }
            ]
        }

    }

)

//tool 2: buscar por remitente
server.tool(
    "buscar_email_de",
    "Busca emails de un remitente específico",
    {
        remitente: z.string().describe("Email del remitente a buscar")
    },
    async ({ remitente }) => {

        const resultados = emails.filter(e => e.from.toLocaleLowerCase().includes(remitente.toLocaleLowerCase()));
        if (resultados.length === 0) {
            return {
                content: [
                    {
                        type: "text",
                        text: `No se encontraron emails de remitentes que contengan "${remitente}".`
                    }
                ]
            }
        }
        const texto = resultados.map(e => `[${e.date}] De: ${e.from}\nAsunto: ${e.subject}\n${e.body}`
    ).join("\n\n---\n\n");

        return {
            content: [
                {
                    type: "text",
                    text: texto
                }
            ]
        }
    }

)

// Tool 3: resumen de bandeja de entrada
server.tool(

    "resumen_bandeja",
    "Proporciona un resumen de la bandeja de entrada: cuantos no leídos, cuantos leidos y de quien son.",
    {},
    async () => {

        const noLeidos = emails.filter(e => !e.read).length;
        const leidos = emails.filter(e => e.read).length;
        const remitentes = [...new Set(emails.map(e => e.from))];
        const texto = `Tienes ${noLeidos} emails no leídos y ${leidos} emails leídos. Los remitentes son: ${remitentes.join(", ")}.`;
        return {
            content: [
                {
                    type: "text",
                    text: texto
                }
            ]
        }

    }

)

const transport = new StdioServerTransport();
await server.connect(transport);