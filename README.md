# Universal Remote Card

Univerzální dálkový ovladač pro Home Assistant. Každému tlačítku lze přiřadit skript nebo Broadlink příkaz.

## Poděkování
Děkuji autorovi [madmicio](https://github.com/madmicio) a přispěvatelům projektu [LG-WebOS-Remote-Control](https://github.com/madmicio/LG-WebOS-Remote-Control) (licence MIT). Vzhled této karty je inspirován jejich prací.

## Instalace přes HACS
1. HACS → ⋮ → Vlastní repozitáře.
2. Vlož adresu tohoto repozitáře, typ **Dashboard**.
3. Nainstaluj **Universal Remote Card** a obnov stránku.

## Ruční instalace
1. Zkopíruj `universal-remote-card.js` do `/config/www/`.
2. Přidej zdroj `/local/universal-remote-card.js` (JavaScript modul).

## Příklad
```yaml
type: custom:universal-remote-card
theme: dark            # auto, dark, light
remote: remote.broadlink_rm4_pro_remote
device: TV Samsung UE46
buttons:
  power:
    script: script.tv_power
  volume_up:
    command: VolUp
```
Skripty a příkazy v příkladu nahraď vlastními. Tlačítka lze nastavit i ve vizuálním editoru.
