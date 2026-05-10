import asyncio
import os
import sys
from tripo3d import TripoClient, TaskStatus

# API key must be provided via environment variable
API_KEY = os.environ.get("TRIPO_API_KEY")

async def generate_model(prompt: str, output_dir: str = "./output"):
    if not API_KEY:
        print("Error: TRIPO_API_KEY environment variable is not set.")
        print("Please set it using: export TRIPO_API_KEY='your_api_key'")
        sys.exit(1)
    if not os.path.exists(output_dir):
        os.makedirs(output_dir)

    print(f"Generating 3D model for prompt: '{prompt}'...")

    async with TripoClient(api_key=API_KEY) as client:
        # Submit a text-to-3D task
        task_id = await client.text_to_model(
            prompt=prompt,
        )
        print(f"Task ID: {task_id}")

        # Wait for the task to complete
        task = await client.wait_for_task(task_id, verbose=True)

        if task.status == TaskStatus.SUCCESS:
            print("Generation successful. Downloading models...")
            # Download the resulting .glb file
            files = await client.download_task_models(task, output_dir)

            for model_type, path in files.items():
                print(f"Downloaded {model_type}: {path}")

            return files
        else:
            print(f"Task failed with status: {task.status}")
            return None

async def main():
    if len(sys.argv) < 2:
        print("Usage: python generate_models.py \"<prompt>\"")
        print("Example: python generate_models.py \"a small wooden table for a tiny house\"")
        sys.exit(1)

    prompt = sys.argv[1]
    await generate_model(prompt)

if __name__ == "__main__":
    asyncio.run(main())
