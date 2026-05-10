import asyncio
import os
import sys
from tripo3d import TripoClient, TaskStatus

# API key must be provided via environment variable
API_KEY = os.environ.get("TRIPO_API_KEY")

async def generate_model(input_data: str, input_type: str = "text", output_dir: str = "./output"):
    if not API_KEY:
        print("Error: TRIPO_API_KEY environment variable is not set.")
        print("Please set it using: export TRIPO_API_KEY='your_api_key'")
        sys.exit(1)
    if not os.path.exists(output_dir):
        os.makedirs(output_dir)

    async with TripoClient(api_key=API_KEY) as client:
        if input_type == "text":
            print(f"Generating 3D model for text prompt: '{input_data}'...")
            # Submit a text-to-3D task
            task_id = await client.text_to_model(
                prompt=input_data,
            )
        elif input_type == "image":
            print(f"Generating 3D model from image file: '{input_data}'...")
            if not os.path.exists(input_data):
                print(f"Error: Image file not found at {input_data}")
                sys.exit(1)

            # Upload the image first
            print("Uploading image...")
            file_token = await client.upload_file(input_data)

            # Submit an image-to-3D task
            print("Submitting image-to-3D task...")
            task_id = await client.image_to_model(
                file=file_token
            )
        else:
            print(f"Error: Unknown input type '{input_type}'. Use 'text' or 'image'.")
            sys.exit(1)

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
    import argparse
    parser = argparse.ArgumentParser(description="Generate 3D .glb models using Tripo AI.")
    parser.add_argument("input", help="The text prompt or the path to the image file.")
    parser.add_argument("--type", choices=["text", "image"], default="text",
                        help="The type of input: 'text' (default) or 'image'.")
    parser.add_argument("--output", default="./output", help="Directory to save the generated models.")

    args = parser.parse_args()

    await generate_model(args.input, input_type=args.type, output_dir=args.output)

if __name__ == "__main__":
    asyncio.run(main())
