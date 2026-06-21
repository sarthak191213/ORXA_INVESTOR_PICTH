import { BedrockRuntimeClient, InvokeModelCommand } from "@aws-sdk/client-bedrock-runtime";

const client = new BedrockRuntimeClient({
  region: process.env.AWS_REGION || "us-east-1",
});

export async function invokeClaudeBedrock({ system, messages, max_tokens = 2000 }) {
  const body = JSON.stringify({
    anthropic_version: "bedrock-2023-05-31",
    max_tokens,
    ...(system && { system }),
    messages,
  });

  const command = new InvokeModelCommand({
    modelId: process.env.BEDROCK_MODEL_ID,
    contentType: "application/json",
    accept: "application/json",
    body,
  });

  const response = await client.send(command);
  return JSON.parse(new TextDecoder().decode(response.body));
}