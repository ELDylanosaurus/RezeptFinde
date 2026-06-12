using Microsoft.AspNetCore.Mvc;
using RezeptBackend.Models;
using RezeptBackend.Services;

namespace RezeptBackend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class RecipesController(ClaudeRecipeService recipeService, ILogger<RecipesController> logger) : ControllerBase
{
    [HttpPost("menu")]
    public async Task<ActionResult<MenuResponse>> GetMenu([FromBody] MenuRequest request)
    {
        if (request.Ingredients is not { Count: > 0 })
            return BadRequest(new { error = "Mindestens eine Zutat erforderlich." });

        try
        {
            var menu = await recipeService.GetMenuAsync(request.Ingredients);
            return Ok(menu);
        }
        catch (InvalidOperationException ex) when (ex.Message.Contains("ApiKey"))
        {
            logger.LogError(ex, "API-Key fehlt");
            return StatusCode(500, new { error = "Server-Konfigurationsfehler." });
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Fehler beim Generieren des Menüs");
            return StatusCode(500, new { error = "Rezepte konnten nicht generiert werden." });
        }
    }
}
