# HOLDFAST Unreal setup

This guide is for the local PC that will run Unreal: RTX 3080, 32 GB RAM, Intel 10900K. That machine meets Epic’s Unreal Engine 5.9 recommendation of 32 GB RAM and a DirectX 12 GPU with 8 GB or more VRAM. An RTX 3080 also meets the Lumen and Nanite GPU rules.

The cloud workspace used for the browser slice cannot run this editor.

---

## 1. Install the tools

1. Install the Epic Games Launcher and Unreal Engine **5.9**.
2. Install Visual Studio 2026, or Visual Studio 2022 version 17.14 or newer.
3. In Visual Studio Installer, enable:
   - Desktop development with C++
   - Game development with C++
   - .NET desktop development
   - Windows SDK 10.0.22621.0 or newer, preferably 10.0.26100
4. Install Git and Git LFS.
5. Update the NVIDIA driver to a current Game Ready or Studio driver.

Epic recommends Visual Studio 2026 for Unreal 5.9. Visual Studio 2022 17.14 remains the minimum.

---

## 2. Get the project

Clone the HOLDFAST repository to the local PC. After the Unreal project exists, the root should contain `Holdfast.uproject`.

Until that project is created, the repository still holds the browser slice and these planning documents.

Run Git LFS once on the machine:

```bash
git lfs install
```

Ignore generated Unreal folders: `Binaries/`, `Intermediate/`, `Saved/`, `DerivedDataCache/`.

---

## 3. Create the first project

On the local PC, after Stage 0 documents are accepted:

1. Open Unreal Engine 5.9.
2. Create a C++ project named `Holdfast`.
3. Use a blank or empty map for the first bring-up.
4. Turn on DirectX 12 and Shader Model 6.
5. Save the project in the repository, beside `docs/`.

The first compile can take a while. After it succeeds, open the project and press Play.

---

## 4. Enable Unreal MCP

Unreal MCP is experimental. It lets Cursor talk to the running editor on the same PC.

1. In the editor, open **Edit > Plugins**.
2. Confirm **Unreal MCP** is enabled. It is on by default in 5.9.
3. Enable **All Toolsets**.
4. Restart the editor.
5. Open **Edit > Editor Preferences > Agentic Workflows > Model Context Protocol**.
6. Confirm **Auto Start Server** is on.

The default MCP URL is `http://127.0.0.1:8000/mcp`. The browser slice also uses port 8000 for `python3 -m http.server`. If both run on the same PC, change the Unreal MCP port to **8001** and generate the client config again.

Generate a Cursor config from the editor console:

```
ModelContextProtocol.GenerateClientConfig Cursor
```

Or use **Generate Client Config** in the Model Context Protocol preferences, with Client Selection set to Cursor.

Keep the MCP server on localhost. It has no authentication and is not meant for remote use.

A first connection check: ask the agent what actors are selected, or what toolsets are available.

---

## 5. Recommended editor settings

- One File Per Actor: on
- Default map: the Holdfast test map, once it exists
- Camera: orthographic, yaw 45°, pitch about 35°
- Git LFS tracking for `*.uasset`, `*.umap`, `*.fbx`, `*.png`, `*.jpg`, `*.tga`, `*.exr`, `*.wav`

Put project MCP instructions in **Project Settings > Agentic Workflows > Model Context Protocol**. Use the rules in `holdfast-mcp-rules.md`.

---

## 6. Daily loop

1. Pull the latest Git branch, including LFS files.
2. Open `Holdfast.uproject`.
3. Start Play In Editor and run the current playtest checks.
4. Make one change: camera, wall join, harvest, or UI.
5. Play again.
6. Commit source, config, docs, and LFS assets.

If the editor and the browser slice are both open, compare the same mission in both. The browser slice stays the rules check until Unreal matches it.

---

## 7. What this cloud agent can and cannot do

This cloud agent can write and update the planning documents, keep the browser spec, and review Unreal source and config in Git.

This cloud agent cannot run Unreal Editor, compile the game on the RTX 3080, or Play In Editor. Those steps happen on the local PC.
