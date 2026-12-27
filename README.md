<p align="center"><img src="https://raw.githubusercontent.com/GeroComp/universal-remote-card/main/logo.png" width="128" alt="Logo"></p>
# Universal Remote Card

[![Přidat do Home Assistantu](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=GeroComp&repository=universal-remote-card&category=plugin)

Univerzální dálkový ovladač pro Home Assistant. Každému tlačítku můžete přiřadit vlastní skript nebo Broadlink příkaz.

![Náhled ovladače: černý vzhled, bílý vzhled a číselná klávesnice](preview.png)

## Funkce
- Výběr skriptů přímo ve vizuálním editoru
- Přímé Broadlink příkazy (název naučeného příkazu nebo `b64:` kód) a režim učení
- Panely: číselná klávesnice, kanály, zdroje a zvuk
- Černý, bílý nebo systémový vzhled, vlastní barvy a velikost
- Podržení šipek, hlasitosti a programů příkaz opakuje, podržení Domů spustí Menu

## Instalace přes Marketplace (Home Assistant 2026.11 a novější)
1. Klikněte na tlačítko nahoře. Ručně: **Nastavení → Marketplace → Vlastní repozitáře** a přidejte `https://github.com/GeroComp/universal-remote-card`, typ **Dashboard**.
2. Stáhněte **Universal Remote Card**.
3. Obnovte stránku a přidejte na panel kartu **Universal Remote Card (Broadlink)**.

Na verzi 2026.10 a starší použijte HACS: ⋮ → Vlastní repozitáře, stejná adresa a typ.

## Ruční instalace
1. Zkopírujte `universal-remote-card.js` do `/config/www/`.
2. Přidejte zdroj `/local/universal-remote-card.js` jako JavaScript modul.

## Příklad
```yaml
type: custom:universal-remote-card
name: Obývací pokoj
theme: dark
remote: remote.broadlink_rm4_pro_remote
device: Moje TV
color_buttons: true
buttons:
  power:
    script: script.tv_power
  volume_up:
    command: VolUp
  app1:
    script: script.tv_netflix
  channel1:
    label: CT 1
    command: num1
```
Entity, skripty a názvy příkazů nahraďte vlastními.

## Nastavení karty
| Volba | Popis |
|---|---|
| `name` | Název nad ovladačem |
| `remote` | Entita Broadlink ovladače |
| `device` | Název zařízení použitý při učení |
| `state_entity` | Entita stavu TV, tlačítko napájení je červené jen při zapnuté TV |
| `theme` | `auto` (výchozí), `dark`, `light` |
| `colors` | Vlastní barvy `background`, `buttons`, `text`, `border` |
| `scale` | Velikost, výchozí `1` |
| `color_buttons` | `true` zobrazí barevná tlačítka |
| `learn_mode` | `true` zapne učení Broadlink příkazů |
| `repeat_ms` | Interval opakování při podržení, výchozí `400` |
| `buttons` | Přiřazení jednotlivých tlačítek |

## Nastavení tlačítka
| Volba | Popis |
|---|---|
| `script` | Skript, má přednost před ostatními volbami |
| `command` | Broadlink příkaz, více příkazů oddělte čárkou |
| `device`, `remote` | Jiné zařízení nebo ovladač jen pro toto tlačítko |
| `service`, `data` | Jiná akce Home Assistantu (jen YAML) |
| `icon` | Vlastní ikona, např. `mdi:netflix` |
| `label` | Popisek položky v seznamu kanálů, zdrojů nebo zvuku |

## Názvy tlačítek
- Horní řada: `channels`, `power`, `keypad`
- Směrový kříž: `sound`, `up`, `source`, `left`, `ok`, `right`, `back`, `down`, `exit`
- Aplikace a barvy: `app1`–`app4`, `red`, `green`, `yellow`, `blue`
- Ovládání: `volume_up`, `volume_down`, `mute`, `channel_up`, `channel_down`, `home`, `menu`, `info`
- Přehrávání: `play`, `pause`, `stop`, `rewind`, `record`, `forward`
- Číslice: `num0`–`num9`
- Seznamy: `channel1`–`channel12`, `source1`–`source8`, `sound1`–`sound8`

Pokud tlačítku `channels`, `keypad`, `sound` nebo `source` přiřadíte příkaz, krátký stisk ho provede a panel se otevře podržením.

## Poděkování
Děkuji autorovi [madmicio](https://github.com/madmicio) a přispěvatelům projektu [LG-WebOS-Remote-Control] Vzhled této karty je inspirován jejich prací.
