import { assertEquals, assertExists } from "https://deno.land/std@0.210.0/assert/mod.ts";
import { fetchAndEncodeImage, handleRequest } from "./index.ts";

Deno.env.set('SUPABASE_URL', 'https://mock.supabase.co');
Deno.env.set('SUPABASE_SERVICE_ROLE_KEY', 'mock-role-key');
Deno.env.set('GEMINI_API_KEY', 'mock-gemini-key');

const originalFetch = globalThis.fetch;

Deno.test("fetchAndEncodeImage - Successfully formats PNG and JPEG URLs", async () => {
  globalThis.fetch = () => {
    return Promise.resolve(new Response(new Uint8Array([137, 80, 78, 71]).buffer));
  };

  const pngResult = await fetchAndEncodeImage("https://example.com/test.png");
  assertEquals(pngResult.inlineData.mimeType, "image/png");
  assertExists(pngResult.inlineData.data);

  const jpgResult = await fetchAndEncodeImage("https://example.com/test.jpg");
  assertEquals(jpgResult.inlineData.mimeType, "image/jpeg");

  globalThis.fetch = originalFetch;
});

Deno.test("API Handler - Returns 405 Method Not Allowed when receiving a GET request", async () => {
  const req = new Request("http://localhost:8000/", { method: "GET" });
  
  const res = await handleRequest(req);
  const body = await res.json();

  assertEquals(res.status, 405);
  assertEquals(body.error, "Method Not Allowed");
});

Deno.test("API Handler - Returns 500 status with safety block error if geminiData.candidates is empty", async () => {
  globalThis.fetch = (input: RequestInfo | URL) => {
    const urlStr = input.toString();
    
    if (urlStr.includes('mock.supabase.co')) {
      return Promise.resolve(new Response(
        JSON.stringify([{ image_url: 'https://example.com/mock.jpg' }]), 
        { headers: { 'Content-Type': 'application/json' } }
      ));
    }
    
    if (urlStr.includes('mock.jpg')) {
      return Promise.resolve(new Response(new Uint8Array([137, 80, 78, 71]).buffer));
    }
    
    
    return Promise.resolve(new Response(
      JSON.stringify({ promptFeedback: { blockReason: "SAFETY" } }),
      { headers: { 'Content-Type': 'application/json' } }
    ));
  };

  const req = new Request("http://localhost:8000/", { 
    method: "POST",
    body: JSON.stringify({ lat: 29.8883, lng: -97.9384 })
  });

  const res = await handleRequest(req);
  const body = await res.json();

  assertEquals(res.status, 500);
  assertEquals(body.error, "AI analysis failed. The images may have triggered a safety filter or the API is unavailable.");
  
  globalThis.fetch = originalFetch;
});

Deno.test("API Handler - Returns 200 with full database row on absolute success", async () => {
  globalThis.fetch = (input: RequestInfo | URL) => {
    const urlStr = input.toString();

    if (urlStr.includes('mock.supabase.co')) {
      if (urlStr.includes('rpc/get_nearby_images')) {
        return Promise.resolve(new Response(
          JSON.stringify([{ image_url: 'https://example.com/mock.jpg' }]),
          { headers: { 'Content-Type': 'application/json' } }
        ));
      }
      if (urlStr.includes('global_events')) {
        return Promise.resolve(new Response(
          JSON.stringify({ id: '123-abc', title: "Spontaneous Hackathon", type: "social" }),
          { headers: { 'Content-Type': 'application/json' } }
        ));
      }

    }
    
    if (urlStr.includes('mock.jpg')) {
      return Promise.resolve(new Response(new Uint8Array([137, 80, 78, 71]).buffer));
    }

    if (urlStr.includes('generativelanguage')) {
      return Promise.resolve(new Response(
        JSON.stringify({
          candidates: [{ content: { parts: [{ text: '{"title": "Spontaneous Hackathon", "type": "social"}' }] } }]
        }),
        { headers: { 'Content-Type': 'application/json' } }
      ));
    }

    return Promise.resolve(new Response(""));
  };

  const req = new Request("http://localhost:8000/", { 
    method: "POST",
    body: JSON.stringify({ lat: 29.8883, lng: -97.9384 })
  });

  const res = await handleRequest(req);
  const body = await res.json();

  assertEquals(res.status, 200);
  assertEquals(body.success, true);
  assertExists(body.eventDetails.title);
  
  globalThis.fetch = originalFetch;
});