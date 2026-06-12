using System.Text;
using System.Text.Json;
using RezeptBackend.Models;

namespace RezeptBackend.Services;

public class ClaudeRecipeService(HttpClient httpClient, IConfiguration config, ILogger<ClaudeRecipeService> logger)
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNameCaseInsensitive = true,
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
    };

    public async Task<MenuResponse> GetMenuAsync(List<string> ingredients)
    {
        var apiKey = config["Anthropic:ApiKey"]
            ?? throw new InvalidOperationException("Anthropic:ApiKey ist nicht konfiguriert.");

        var ingredientList = string.Join(", ", ingredients);

        var prompt = $$"""
            Du bist ein erfahrener Küchenchef. Der Benutzer hat folgende Zutaten zur Verfügung: {{ingredientList}}.

            Erstelle genau 3 Rezepte, die primär diese Zutaten verwenden. Ergänze nur wenige Standardzutaten (Salz, Pfeffer, Öl, Wasser).
            Sortiere nach bestem Match (meiste Übereinstimmung mit den verfügbaren Zutaten zuerst).

            Antworte AUSSCHLIESSLICH mit gültigem JSON ohne Markdown-Codeblöcke oder Erklärungen.
            Schema: {"recipes":[{"title":"string","description":"string","time":"string","difficulty":"string","emoji":"string","ingredients":["string"],"steps":["string"]}]}

            Regeln:
            - "difficulty" ist genau einer von: "Einfach", "Mittel", "Schwer"
            - "time" im Format "X Min" oder "X Std"
            - "description" ist ein einziger appetitlicher Satz
            - "emoji" ist ein einzelnes passendes Lebensmittel-Emoji (z.B. 🍝, 🥗, 🍲)
            - "ingredients" mit konkreten Mengenangaben auf Deutsch
            - "steps" mit 4-7 klaren Kochschritten auf Deutsch
            """;

        var requestBody = new
        {
            model = "claude-sonnet-4-6",
            max_tokens = 2048,
            messages = new[] { new { role = "user", content = prompt } },
        };

        var request = new HttpRequestMessage(HttpMethod.Post, "https://api.anthropic.com/v1/messages");
        request.Headers.Add("x-api-key", apiKey);
        request.Headers.Add("anthropic-version", "2023-06-01");
        request.Content = new StringContent(
            JsonSerializer.Serialize(requestBody),
            Encoding.UTF8,
            "application/json"
        );

        var response = await httpClient.SendAsync(request);
        var responseBody = await response.Content.ReadAsStringAsync();

        if (!response.IsSuccessStatusCode)
        {
            logger.LogError("Claude API Fehler {Status}: {Body}", response.StatusCode, responseBody);
            throw new HttpRequestException($"Claude API Fehler: {response.StatusCode}");
        }

        using var doc = JsonDocument.Parse(responseBody);
        var claudeText = doc.RootElement
            .GetProperty("content")[0]
            .GetProperty("text")
            .GetString() ?? "{}";

        var claudeResponse = JsonSerializer.Deserialize<ClaudeMenuResponse>(claudeText, JsonOptions)
            ?? throw new InvalidOperationException("Claude-Antwort konnte nicht geparst werden.");

        var recipes = claudeResponse.Recipes
            .Select((r, i) => new RecipeResult(
                Id: $"ai-{i + 1}",
                Title: r.Title,
                Description: r.Description,
                Time: r.Time,
                Difficulty: r.Difficulty,
                Emoji: r.Emoji,
                Ingredients: r.Ingredients,
                Steps: r.Steps
            ))
            .ToList();

        return new MenuResponse(recipes);
    }
}
