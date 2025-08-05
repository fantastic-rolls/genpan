import importlib.resources
import json
import os
import subprocess
from argparse import ArgumentParser
from os.path import abspath, isfile, join
from tempfile import NamedTemporaryFile
from typing import TypedDict

from art import text2art


class Panel(TypedDict):
    width: int
    duration: int
    name: str
    background: str
    image: str
    panels: list[str]
    output: str
    is_fight: bool


def generate_jobs(
    config_path: str,
    p_input: str,
    p_output: str,
    duration: int,
    background: str,
    width: int,
    fight: bool,
) -> int:
    panels = {}
    print(f"Listing {p_input}")
    for e in os.listdir(p_input):
        full_path = abspath(join(p_input, e))
        if (
            not isfile(full_path)
            or not full_path.endswith(".png")
            or not e.startswith("panel_")
        ):
            continue
        _, pid, *extras = e[:-4].split("_", 3)
        spid = "1"
        if extras:
            spid = extras[0]
        p: Panel = panels.setdefault(
            pid,
            Panel(
                name=f"panel_{pid}",
                width=width,
                duration=duration,
                background=background,
                panels=[],
                output=join(p_output, f"panel_{pid}.mov"),
                is_fight=fight,
            ),
        )

        if spid == "img":
            p["image"] = full_path
        else:
            p["panels"].append(full_path)

    print(f"Found {len(panels)} panels")

    if not panels:
        return 0

    for p in panels.values():
        p["panels"] = sorted(p["panels"])

    with open(config_path, "w", encoding="utf8") as fp:
        print(f"Writing config file: {config_path}")
        json.dump(
            {
                "panels": [v for v in panels.values()],
            },
            fp,
        )
    return len(panels)


def run_script(ae_script: str) -> None:
    wrapper = f"""
tell application "Adobe After Effects 2025"
    DoScriptFile "{ae_script}"
end tell"""

    p = subprocess.Popen(
        "osascript",
        stdin=subprocess.PIPE,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        encoding="utf8",
        text=True,
    )
    print("Running script in After effects...")
    _ = p.communicate(wrapper)[0].split("\n")


def generate_ae_script(config_file: str) -> str:
    my_module_root = importlib.resources.files("genpan.genpan")
    templates_root = my_module_root.joinpath("ae_scripts")
    script_file = NamedTemporaryFile(
        prefix="genpan-", suffix="-script-gen-panels.js", delete=False
    ).name
    with templates_root.joinpath("gen_panels.js").open("r") as src_fp:
        with open(script_file, "w", encoding="utf8") as fp:
            for line in src_fp.readlines():
                if "___TMPLT_CONFIG_FILE___" in line:
                    line = line.replace("___TMPLT_CONFIG_FILE___", config_file)
                fp.write(line)

    return script_file


def main() -> None:
    parser = ArgumentParser(
        prog="genpan", description="Generate annotation panel videos"
    )
    parser.add_argument("-i", "--input", help="Folder containing panels source images")
    parser.add_argument(
        "-o", "--output", default="./out", help="Folder where videos will be generated"
    )
    parser.add_argument(
        "-d", "--panel-duration", type=int, default=5, help="Panel duration in seconds"
    )
    parser.add_argument(
        "-w", "--panel-width", type=int, default=620, help="Panel width in pixel"
    )
    parser.add_argument(
        "--fight", action="store_true", help="Generate panels for fighting sections"
    )
    parser.add_argument("-bg", "--panel-background", help="Panel background")
    parser.add_argument("-ae", "--after-effects-binary")
    args = parser.parse_args()

    print(text2art("GenPan", font="colossal"))

    config_file = NamedTemporaryFile(
        prefix="genpan-", suffix="-config.json", delete=False
    ).name

    output = abspath(args.output)
    print(f"Create output directory: {output}")
    os.makedirs(output, exist_ok=True)

    nb_panels = generate_jobs(
        config_file,
        args.input or os.getcwd(),
        output,
        args.panel_duration,
        args.panel_background,
        args.panel_width,
        args.fight,
    )
    if nb_panels > 0:
        script_file = generate_ae_script(config_file)
        run_script(script_file)
