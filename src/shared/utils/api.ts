export function handleApiError(error: unknown) {
  console.error("API Error:", error);
  
  if (error instanceof Error) {
    return new Response(
      JSON.stringify({ error: error.message }), 
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }
  
  return new Response(
    JSON.stringify({ error: "Internal server error" }), 
    { status: 500, headers: { "Content-Type": "application/json" } }
  );
}