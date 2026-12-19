#!/usr/bin/env python3
"""从项目目录构建可离线使用的鹈鹕飞骑。只依赖 Python 标准库。"""
import argparse
import base64
import json
import re
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'src'
ASSETS = ROOT / 'assets'
CONFIG = ROOT / 'config'
MODULES = (
    'render/scene', 'render/rider', 'render/coast', 'render/track', 'render/cockpit',
    'combat/targets', 'roguelike/build', 'game/state', 'bay/profile', 'render/models', 'game/events',
    'combat/boss', 'render/camera', 'combat/weapons', 'render/effects',
    'roguelike/combat', 'render/skills', 'render/garage', 'ui/controls', 'ui/hud', 'ui/selection',
    'bay/base', 'game/loop',
)


def read(path):
    return path.read_text(encoding='utf-8')


def load_rules():
    return {key: json.loads(read(CONFIG / (key + '.json')))
            for key in ('progression', 'skills', 'evolutions', 'bay')}


def check_rules(data):
    """按需检查配方引用、技能槽数、起手池和显示文本。不会启动浏览器。"""
    skills, evolution = data['skills'], data['evolutions']
    rules = data['progression']
    build, offers = rules['build'], rules['offers']
    ids = {s['id'] for s in skills['skills']}
    masteries = {s['id'] for s in skills['masteries']}
    if len(ids | masteries) != len(skills['skills']) + len(skills['masteries']):
        raise ValueError('技能标识重复')
    if offers['choices'] != 3 or offers['choose'] != 1 or len(masteries) < 3:
        raise ValueError('当前界面需要三个选项并选择一个，至少需要三种精通')
    if not 2 <= build['slots'] <= len(ids) or build['maxEvolutions'] * 2 > build['slots']:
        raise ValueError('技能槽数量与配方数量不兼容')
    if not 1 <= build['levelForEachIngredient'] <= build['maxLevel']:
        raise ValueError('材料等级越界')
    stats = rules['stats']
    if stats['roadSecondsPerBoss'] != stats['stageSeconds'] * 3:
        raise ValueError('首领前应包含三段赛道')
    for cats in rules['draw']['opening']:
        if not any(s['category'] in cats for s in skills['skills']):
            raise ValueError('缺少起手候选 ' + str(cats))
    for s in skills['skills']:
        if len(s['values']) != build['maxLevel']:
            raise ValueError(s['id'] + ' 缺少等级数值')
    seen = set()
    for r in evolution:
        pair = frozenset(r['requires'])
        if len(pair) != 2 or not pair <= ids or pair in seen:
            raise ValueError(r['id'] + ' 的配方材料无效')
        seen.add(pair)
    for s in skills['skills'] + evolution:
        for key in re.findall(r'\{(\w+)\}', s['effect']):
            if key != 'x' and key not in s['params']:
                raise ValueError(s['id'] + ' 缺少卡面参数 ' + key)


def assemble(data):
    font = base64.b64encode((ASSETS / 'lilita-one.woff2').read_bytes()).decode('ascii')
    css = read(SOURCE / 'ui/base.css').replace('{{FONT}}', font) + '\n' + read(SOURCE / 'ui/draft.css') + '\n' + read(SOURCE / 'bay/base.css')
    js = '\n\n'.join('// --- ' + part + '.js ---\n' + read(SOURCE / (part + '.js'))
                     for part in MODULES)
    chunks = {
        'STYLE': css, 'ICONS': read(ASSETS / 'icons.svg'),
        'BAY': read(SOURCE / 'bay/base.html'), 'CARDS': read(SOURCE / 'ui/draft.html'), 'NOTES': read(ASSETS / 'licenses.txt'),
        'ENGINE': read(ASSETS / 'three.r160.min.js'),
        'CONFIG': json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c'),
        'CODE': js,
    }
    return re.sub(r'\{\{([A-Z]+)\}\}', lambda m: chunks[m[1]], read(SOURCE / 'index.html'))


def main():
    parser = argparse.ArgumentParser(description='打包鹈鹕飞骑 V5，保留已生成的版本')
    parser.add_argument('--check-config', action='store_true', help='只核对配置引用并退出')
    parser.add_argument('--web', action='store_true', help='核对配置并更新网站的单文件游戏')
    parser.add_argument('--name', default=datetime.now().strftime('%y%m%d') + '-鹈鹕飞骑-海湾传奇-V5.html')
    args = parser.parse_args()
    rules = load_rules()
    if args.check_config or args.web:
        check_rules(rules)
        print('配置引用检查完成')
    if args.check_config:
        return
    if args.web:
        output = ROOT / 'docs' / 'play' / 'index.html'
        output.parent.mkdir(exist_ok=True, parents=True)
        output.write_text(assemble(rules), encoding='utf-8')
        print(output)
        return
    if Path(args.name).name != args.name or not args.name.endswith('.html'):
        parser.error('--name 仅接受 HTML 文件名')
    html = assemble(rules)
    folder = ROOT / 'releases' / 'V5'
    folder.mkdir(exist_ok=True, parents=True)
    output = folder / args.name
    with output.open('x', encoding='utf-8') as stream:
        stream.write(html)
    print(output)


if __name__ == '__main__':
    main()
