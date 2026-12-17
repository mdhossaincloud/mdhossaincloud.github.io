/* Device Explorer (v6): isometric exploded views of real devices, drawn with their true forms
   (cylinders, domes, rounded cases, upright towers), not stacked boxes.
   Drag the bar to pull a device apart, hover or tap a part to learn what it does.
   Dependency-free SVG. Generic educational models; no real configuration is shown. */
(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const L = Object.assign({
    exTabs: 'Choose a device', exAssembled: 'Assembled', exExploded: 'Exploded', exBar: 'Drag to explode the device',
    exHint: 'Drag the bar to pull the device apart, then hover or tap a part to see what it does.',
    exWhat: 'What it does', exCheck: 'What I check', exParts: 'Parts'
  }, window.I18N || {});
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const C = 0.866, H = 0.5;                       /* isometric constants */
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t) => 1 - Math.pow(1 - t, 3);

  /* part: id, name, size [w,d,h], assembled position [x,y,z], explode offset [dx,dy,dz], colour, what, check */
  const DEVICES = {
    router: { name: 'Router', short: 'MikroTik-class', parts: [
      { id: 'base', n: 'Chassis and base plate', b: [8, 5, .6], p: [0, 0, 0], e: [0, 0, 0], c: '#5f7191',
        w: 'The case holds every board in place and carries heat away. Many routers rely on the metal body as a passive heat sink.',
        k: 'Ventilation and mounting. In a hot cabinet, temperature is the first thing I look at before blaming the router.' },
      { id: 'psu', n: 'Power input and regulators', b: [2.6, 1.8, .5], p: [.5, .5, .6], e: [-1.2, 1.8, 1.6], c: '#c9862e',
        w: 'Turns the supply (DC adapter or PoE-in) into the several stable voltages the CPU, memory and ports need.',
        k: 'Input voltage and adapter. A failing supply shows up as random reboots and “power failure” entries in the log.' },
      { id: 'pcb', n: 'Mainboard (PCB)', b: [7.2, 4.2, .25], p: [.4, .4, 1.1], e: [0, 0, 3.0], c: '#2f8f6b',
        w: 'The green board that every chip plugs into. Copper traces carry data between CPU, memory, switch chip and ports.',
        k: 'Rarely touched on site: board faults usually mean replacement, so I keep a tested config backup ready.' },
      { id: 'cpu', n: 'CPU and heat sink', b: [2.2, 2.2, .7], p: [3.2, 1.2, 1.35], e: [0, 0, 5.0], c: '#4d8dff',
        w: 'Runs the operating system and does the thinking: routing, NAT, firewall rules and VPN encryption.',
        k: 'CPU load. On RouterOS: /system resource print. High load often comes from firewall rules that skip the fast path.' },
      { id: 'ram', n: 'RAM and flash storage', b: [1.5, 1.1, .4], p: [5.9, 1.0, 1.35], e: [1.2, -.4, 4.2], c: '#8b9cff',
        w: 'RAM holds the live connection table and routes. Flash stores the firmware and the saved configuration.',
        k: 'Free memory and a recent configuration export. Flash survives power loss; RAM does not.' },
      { id: 'sw', n: 'Switch chip', b: [1.5, 1.5, .45], p: [1.0, 2.4, 1.35], e: [-1.2, 0, 4.2], c: '#3dd6e6',
        w: 'Moves frames between the LAN ports in hardware, so ordinary local traffic never burdens the CPU.',
        k: 'VLAN and bridge settings. If hardware offload is off, local traffic falls back to the CPU and slows down.' },
      { id: 'eth', n: 'Ethernet ports and magnetics', b: [5.6, 1.1, 1.0], p: [1.0, 3.6, 1.35], e: [0, 1.6, 6.6], c: '#9aa8c2',
        w: 'RJ45 sockets with isolation transformers. They negotiate speed and duplex with whatever is plugged in.',
        k: 'Link lights, cable test and negotiated speed. A link stuck at 100 Mbps usually means a bad cable or crimp.' },
      { id: 'cover', n: 'Top cover and status LEDs', b: [8, 5, .6], p: [0, 0, 2.4], e: [0, 0, 9.6], c: '#6c7e9f',
        w: 'Closes the box and shows power, link and activity on LEDs, the quickest health check there is.',
        k: 'LED pattern first, before any login. Steady link, blinking activity, no amber warning.' }
    ] },
    switch: { name: 'Managed PoE switch', short: 'LAN core', parts: [
      { id: 'base', n: 'Rack chassis', b: [10, 4.4, .5], p: [0, 0, 0], e: [0, 0, 0], c: '#5f7191',
        w: 'A 19-inch metal case that bolts into the rack and channels airflow from front to back.',
        k: 'Rack screws, clear vents and cable strain relief. Blocked airflow shortens a switch’s life.' },
      { id: 'psu', n: 'Power supply and PoE budget', b: [2.6, 2.0, .9], p: [.4, .4, .5], e: [-1.4, 1.6, 1.5], c: '#c9862e',
        w: 'Converts mains power for the electronics and supplies the PoE budget shared by all powered ports (cameras, phones, access points).',
        k: 'PoE budget. Adding one more camera than the budget allows makes ports drop or stay dark.' },
      { id: 'pcb', n: 'Mainboard (PCB)', b: [9.4, 3.8, .25], p: [.3, .3, 1.4], e: [0, 0, 3.0], c: '#2f8f6b',
        w: 'Connects the switching chip, management CPU, memory and every port circuit.',
        k: 'Board faults are replacement jobs; the configuration backup is what saves the time.' },
      { id: 'asic', n: 'Switching ASIC and heat sink', b: [2.2, 2.2, .7], p: [3.4, .9, 1.65], e: [0, 0, 5.0], c: '#4d8dff',
        w: 'Forwards frames at wire speed and keeps the MAC address table, the list of which device sits behind which port.',
        k: 'The MAC table when a device “disappears”: show it, find the port, then check cable and VLAN.' },
      { id: 'cpu', n: 'Management CPU and flash', b: [1.7, 1.7, .5], p: [6.2, 1.2, 1.65], e: [.8, 0, 4.2], c: '#8b9cff',
        w: 'A small processor that runs the web and command-line interface, VLAN and spanning-tree logic. It does not forward traffic.',
        k: 'Config backup and firmware version. A busy management CPU slows the admin page, not the network.' },
      { id: 'sfp', n: 'SFP+ uplink cages', b: [2.2, 1.2, .8], p: [7.2, 2.6, 1.65], e: [1.2, 1.2, 6.2], c: '#3dd6e6',
        w: 'Slots for fibre or direct-attach modules, used for fast uplinks between switches or to the router.',
        k: 'Module type and light levels. Mixed or unsupported modules are a common cause of “no link”.' },
      { id: 'ports', n: 'RJ45 PoE ports', b: [6.4, 1.1, 1.0], p: [.7, 3.0, 1.65], e: [0, 1.6, 6.6], c: '#9aa8c2',
        w: 'Copper ports that carry data and, on PoE ports, electrical power for powered devices over the same cable.',
        k: 'Port status, speed, PoE draw and errors. Rising CRC errors point to a bad cable.' },
      { id: 'cover', n: 'Top cover and vents', b: [10, 4.4, .5], p: [0, 0, 2.7], e: [0, 0, 9.4], c: '#6c7e9f',
        w: 'Protects the board and shapes the airflow; the front panel LEDs mirror port state.',
        k: 'Amber LEDs on a port, or a whole row dark, tell me where to start before opening the web page.' }
    ] },
    ap: { name: 'Wi-Fi access point', short: 'Wireless', parts: [
      { id: 'mount', n: 'Mounting plate', b: [6, 6, .4], p: [0, 0, 0], e: [0, 0, 0], c: '#5f7191',
        w: 'Fixes the unit to a ceiling or wall and sets its height, which matters as much as its settings for coverage.',
        k: 'Mount high and central, clear of metal. Coverage problems are often placement problems.' },
      { id: 'pd', n: 'PoE input and power regulation', b: [2.2, 1.8, .5], p: [.6, 3.6, .4], e: [-1.2, 1.2, 1.4], c: '#c9862e',
        w: 'Receives power and data over one network cable and converts it for the radios and processor.',
        k: 'The switch port’s PoE class and cable length. Weak PoE makes radios downshift or reboot.' },
      { id: 'pcb', n: 'Mainboard (PCB)', b: [5.2, 5.2, .22], p: [.4, .4, .85], e: [0, 0, 2.6], c: '#2f8f6b',
        w: 'Carries the processor, radios and the wired Ethernet connection.',
        k: 'Firmware version and uptime; frequent reboots usually trace back to power or firmware.' },
      { id: 'soc', n: 'SoC (controller CPU)', b: [1.8, 1.8, .6], p: [1.0, 1.2, 1.07], e: [-.8, 0, 4.4], c: '#4d8dff',
        w: 'Runs the access point software: client association, roaming, VLAN tagging and security.',
        k: 'Connected-client count. Too many clients on one AP is a capacity problem, not a signal problem.' },
      { id: 'radio', n: 'Wi-Fi radios (2.4 and 5 GHz)', b: [2.2, 1.4, .4], p: [3.0, 1.6, 1.07], e: [1.2, 0, 4.4], c: '#3dd6e6',
        w: 'Two radios: 2.4 GHz reaches further through walls, 5 GHz is faster over shorter range.',
        k: 'Channel and signal level. Neighbouring networks on the same channel are the usual cause of slow Wi-Fi.' },
      { id: 'ant', n: 'Antenna array', b: [4, .5, 1.1], p: [1.0, 4.5, 1.07], e: [0, 1.2, 6.4], c: '#8b9cff',
        w: 'Printed or internal antennas that shape where the signal goes; a ceiling unit radiates downward.',
        k: 'Orientation and obstructions. Do not hide it above a metal ceiling tile or inside a cabinet.' },
      { id: 'dome', n: 'Cover and status LED', b: [6, 6, .5], p: [0, 0, 2.3], e: [0, 0, 9.0], c: '#6c7e9f',
        w: 'The plastic cover is transparent to radio waves; the LED shows boot, ready and fault states.',
        k: 'The LED state, then the controller’s view of the device.' }
    ] },
    camera: { name: 'IP camera', short: 'CCTV', parts: [
      { id: 'base', n: 'Mount base and cable entry', b: [5, 5, .5], p: [0, 0, 0], e: [0, 0, 0], c: '#5f7191',
        w: 'Attaches to the ceiling or wall and holds the network cable. A weather seal keeps moisture out.',
        k: 'Seal and cable gland. Water in the housing kills more outdoor cameras than anything else.' },
      { id: 'pcb', n: 'Main board (SoC and memory)', b: [4.2, 4.2, .25], p: [.4, .4, .5], e: [0, 0, 1.8], c: '#2f8f6b',
        w: 'The processor compresses video (H.264 / H.265), runs the web server and speaks the network protocols.',
        k: 'Stream settings. Bitrate and frame rate decide both picture quality and how much storage you need.' },
      { id: 'sd', n: 'microSD slot', b: [1.0, 1.3, .2], p: [3.2, .6, .75], e: [1.2, -.8, 3.0], c: '#c9862e',
        w: 'Optional local recording, a safety net when the network to the recorder drops.',
        k: 'Card health and write endurance. Use cards rated for continuous recording.' },
      { id: 'sensor', n: 'Image sensor board', b: [2.2, 2.2, .3], p: [1.4, 1.4, .75], e: [0, 0, 3.8], c: '#4d8dff',
        w: 'Turns light into a digital image. A bigger sensor gathers more light, which helps at night.',
        k: 'Image quality at night and against bright windows (wide dynamic range).' },
      { id: 'lens', n: 'Lens assembly', b: [1.6, 1.6, 1.4], p: [1.7, 1.7, 1.05], e: [0, 0, 5.8], c: '#3dd6e6',
        w: 'Focuses the scene on the sensor. Focal length sets the field of view: short is wide, long is zoomed in.',
        k: 'Focus and field of view at install time. A dirty or fogged lens looks like a camera fault.' },
      { id: 'ir', n: 'Infrared LEDs', b: [.8, 3.4, .3], p: [.3, .8, 1.05], e: [-1.6, 0, 4.8], c: '#e0556b',
        w: 'Invisible light that lets the camera see in the dark. Black-and-white night mode is switched on by a light sensor.',
        k: 'Reflection from nearby walls or the dome glare. Mount away from surfaces that bounce IR back.' },
      { id: 'dome', n: 'Dome cover', b: [5, 5, .6], p: [0, 0, 2.5], e: [0, 0, 8.2], c: '#6c7e9f',
        w: 'A clear, impact-resistant dome that protects the lens and hides which way the camera points.',
        k: 'Scratches and condensation. Clean it as part of preventive maintenance.' }
    ] },
    pc: { name: 'Desktop PC', short: 'Workstation', parts: [
      { id: 'case', n: 'Case and chassis', b: [9, 6, .5], p: [0, 0, 0], e: [0, 0, 0], c: '#5f7191',
        w: 'The steel frame that holds every component, shields the electronics and guides airflow from the front fans to the rear.',
        k: 'Dust. A clogged filter or fan is the most common reason an office PC runs hot and slows down.' },
      { id: 'psu', n: 'Power supply (PSU)', b: [3, 2.6, 1.6], p: [.4, .4, .5], e: [-1.6, 1.6, 1.4], c: '#c9862e',
        w: 'Converts mains AC into the low DC voltages the board, drives and graphics card use, and protects them from surges.',
        k: 'Wattage headroom and age. An ageing supply causes random shutdowns under load.' },
      { id: 'drive', n: 'SSD / hard drive', b: [2.4, 1.6, .6], p: [.6, 3.6, .5], e: [-1.4, 1.2, 3.0], c: '#8b9cff',
        w: 'Permanent storage for the operating system and files. An SSD has no moving parts and boots in seconds.',
        k: 'SMART health and free space. A failing drive warns first: slow boots, freezes, clicking.' },
      { id: 'mobo', n: 'Motherboard', b: [7.6, 5.0, .25], p: [.6, .5, 2.1], e: [0, 0, 4.6], c: '#2f8f6b',
        w: 'The main circuit board that links the CPU, memory, storage, graphics and every port.',
        k: 'BIOS version and that the board sees all RAM and drives.' },
      { id: 'cpu', n: 'CPU and cooler', b: [2.2, 2.2, 1.2], p: [2.4, 1.2, 2.35], e: [0, 0, 7.0], c: '#4d8dff',
        w: 'The processor that runs every program, topped by a heat sink and fan that carry heat away.',
        k: 'Temperature and thermal paste. High idle temperatures usually mean a loose cooler or dried paste.' },
      { id: 'ram', n: 'Memory (RAM) sticks', b: [.5, 2.6, 1.0], p: [5.4, 1.2, 2.35], e: [1.4, -.6, 6.2], c: '#3dd6e6',
        w: 'Fast working memory for open programs. More RAM means more things open at once before the PC slows.',
        k: 'Reseat the sticks first if the PC beeps or will not start.' },
      { id: 'gpu', n: 'Graphics card', b: [4.6, 1.1, .8], p: [2.0, 3.4, 2.35], e: [-.4, 1.8, 8.4], c: '#e0556b',
        w: 'Draws the picture on the screen. Office PCs often use the graphics built into the CPU instead of a separate card.',
        k: 'Display cable and driver. Black screen with fans running often means a loose card or monitor input.' },
      { id: 'lid', n: 'Side panel and front fans', b: [9, 6, .5], p: [0, 0, 3.8], e: [0, 0, 11.0], c: '#6c7e9f',
        w: 'The removable panel gives access; fans pull cool air through the front and push warm air out the back.',
        k: 'Free space around the case. A PC pushed against a wall or inside a cupboard overheats.' }
    ] },
    laptop: { name: 'Laptop', short: 'Mobile', parts: [
      { id: 'base', n: 'Bottom case', b: [9, 6, .4], p: [0, 0, 0], e: [0, 0, 0], c: '#5f7191',
        w: 'The underside holds the rubber feet and vents, and has service hatches on many business models.',
        k: 'Vents on a soft surface cause overheating. A hard desk or a cooling stand helps.' },
      { id: 'batt', n: 'Battery', b: [5.2, 2.6, .5], p: [.8, 3.0, .4], e: [0, 1.6, 1.4], c: '#c9862e',
        w: 'A lithium-ion pack that powers the laptop away from a socket. It wears out with charge cycles.',
        k: 'Battery health report (powercfg /batteryreport). A swollen battery is replaced immediately.' },
      { id: 'mobo', n: 'Motherboard', b: [7.8, 2.6, .25], p: [.6, .4, .8], e: [0, 0, 3.0], c: '#2f8f6b',
        w: 'One compact board carries CPU, memory, ports and wireless. It is the most expensive part to replace.',
        k: 'Test with the charger only (battery removed) to separate board faults from battery faults.' },
      { id: 'cpu', n: 'CPU and cooling fan', b: [2.2, 2.0, .7], p: [4.6, .6, 1.05], e: [1.0, 0, 4.6], c: '#4d8dff',
        w: 'The processor and a small fan with a heat pipe that moves heat to the vents.',
        k: 'Fan noise and temperature. Cleaning the fan restores performance on many old laptops.' },
      { id: 'ssd', n: 'SSD and Wi-Fi card', b: [1.8, 1.0, .35], p: [1.2, .6, 1.05], e: [-1.0, 0, 4.6], c: '#8b9cff',
        w: 'The SSD stores everything; the small Wi-Fi card connects to wireless networks.',
        k: 'Drive health, and the Wi-Fi driver when the laptop cannot see networks.' },
      { id: 'deck', n: 'Keyboard and touchpad', b: [9, 5.4, .5], p: [0, 0, 1.4], e: [0, 0, 6.4], c: '#7d8fb3',
        w: 'The top deck with keys, touchpad and palm rests, wired to the board by thin ribbon cables.',
        k: 'Spilled drinks. Power off at once, then clean and dry before turning it on.' },
      { id: 'lid', n: 'Display lid and screen', b: [9, .45, 5.4], p: [0, 0, 1.9], e: [0, -1.6, 4.4], o: -50, c: '#4a5a78',
        w: 'The LCD panel with a webcam and antennas in the frame. The hinge carries the display cable.',
        k: 'Cracked panel or flicker is usually the screen cable at the hinge, not the board.' }
    ] },
    phone: { name: 'Mobile phone', short: 'Smartphone', parts: [
      { id: 'back', n: 'Back cover', b: [3.4, 6.8, .22], p: [0, 0, 0], e: [0, 0, 0], c: '#5f7191',
        w: 'Glass or polymer back. It holds the NFC and wireless-charging coils on many phones.',
        k: 'Cracks let in water. A case and screen protector are the cheapest repair plan.' },
      { id: 'batt', n: 'Battery', b: [2.8, 3.4, .3], p: [.3, .3, .22], e: [0, 0, 1.6], c: '#c9862e',
        w: 'A flat lithium-polymer cell that takes up about half of the phone’s volume.',
        k: 'Battery health in settings. Heat and full discharge cycles wear it fastest.' },
      { id: 'pcb', n: 'Mainboard', b: [2.8, 2.9, .2], p: [.3, 3.8, .22], e: [0, .6, 3.2], c: '#2f8f6b',
        w: 'A tiny board folded around the battery, carrying the processor, memory and radios.',
        k: 'Liquid damage shows on a small indicator inside the SIM tray.' },
      { id: 'soc', n: 'Chip (SoC) and modem', b: [1.4, 1.4, .3], p: [.9, 4.4, .42], e: [0, .4, 4.9], c: '#4d8dff',
        w: 'One chip that combines CPU, graphics, AI engine and the cellular modem and Wi-Fi radios.',
        k: 'Updates. System updates fix most speed and battery complaints.' },
      { id: 'cam', n: 'Camera module', b: [1.5, 1.5, .35], p: [1.6, 5.2, .42], e: [.4, 0, 6.4], c: '#3dd6e6',
        w: 'Lenses, a small image sensor and stabiliser. Phone cameras rely heavily on software processing.',
        k: 'Clean the lens first; most “blurry camera” faults are a smudge.' },
      { id: 'disp', n: 'Display panel', b: [3.2, 6.4, .2], p: [.1, .2, .75], e: [0, 0, 8.0], c: '#3b4a68',
        w: 'The OLED or LCD layer plus the touch sensor that reads your finger.',
        k: 'Ghost touches usually mean a damaged digitiser or a poor screen protector.' },
      { id: 'glass', n: 'Cover glass', b: [3.4, 6.8, .22], p: [0, 0, .95], e: [0, 0, 9.6], c: '#8c9ec2',
        w: 'Hardened glass that protects the display and forms the front of the phone.',
        k: 'Use a tempered-glass protector and avoid keeping keys in the same pocket.' }
    ] },
    server: { name: 'Rack server', short: 'Compute', parts: [
      { id: 'base', n: 'Chassis', b: [10, 5, .5], p: [0, 0, 0], e: [0, 0, 0], c: '#5f7191', w: 'A 1U steel case that bolts into the rack and guides cool air from the front fans to the back.', k: 'Rail fit and free airflow in front and behind. Blocked air shortens a server’s life.' },
      { id: 'psu', n: 'Redundant power supply', b: [2.6, 2.2, 1.0], p: [.4, .4, .5], e: [-1.4, 1.6, 1.4], c: '#c9862e', w: 'Converts mains power for the board. Servers usually carry two, so one can fail without downtime.', k: 'Both supplies lit and on separate power feeds (or a UPS).' },
      { id: 'drives', n: 'Drive bays', b: [5.2, 1.1, 1.0], p: [1.0, 3.7, .5], e: [0, 1.6, 3.0], c: '#8b9cff', w: 'Hot-swap slots for SSDs or hard disks, usually grouped in a RAID set.', k: 'Drive lights and RAID health. Replace a failed disk before a second one fails.' },
      { id: 'pcb', n: 'Mainboard', b: [9.2, 4.4, .25], p: [.4, .3, 1.5], e: [0, 0, 3.2], c: '#2f8f6b', w: 'Carries the CPU sockets, memory slots, storage controller and network ports.', k: 'Firmware and BIOS version, and that all memory and drives are detected.' },
      { id: 'cpu', n: 'CPU and heat sink', b: [2.2, 2.2, .9], p: [3.2, .8, 1.75], e: [0, 0, 5.4], c: '#4d8dff', w: 'The processor that runs every service, with a finned heat sink that carries heat to the airflow.', k: 'Temperature and load. High idle temperature means dust or dried thermal paste.' },
      { id: 'ram', n: 'Memory modules', b: [2.8, 1.6, .6], p: [6.2, .8, 1.75], e: [1.2, 0, 4.4], c: '#3dd6e6', w: 'Fast working memory. Servers use error-correcting (ECC) memory that repairs single-bit faults.', k: 'Memory errors in the log. A repeating error points to one bad stick.' },
      { id: 'cover', n: 'Top cover and fans', b: [10, 5, .5], p: [0, 0, 2.8], e: [0, 0, 9.6], c: '#6c7e9f', w: 'Closes the case and holds the fan wall that pulls air across the hot parts.', k: 'Fan speed and noise. A fan that stops causes thermal shutdown within minutes.' }
    ] },
    nvr: { name: 'NVR recorder', short: 'CCTV storage', parts: [
      { id: 'base', n: 'Chassis', b: [8, 5, .5], p: [0, 0, 0], e: [0, 0, 0], c: '#5f7191', w: 'A compact metal case that holds the disks and board and shields them from dust.', k: 'Ventilation. An NVR in a closed cupboard overheats and drops recordings.' },
      { id: 'psu', n: 'Power supply', b: [2.2, 1.6, .8], p: [.5, .5, .5], e: [-1.2, 1.4, 1.4], c: '#c9862e', w: 'Supplies the disks and board. Often an internal adapter with a small fan.', k: 'Stable power or a UPS. Power cuts are the main cause of corrupted recordings.' },
      { id: 'disks', n: 'Surveillance disks', b: [5.4, 2.2, 1.0], p: [1.0, 2.2, .5], e: [0, 1.4, 3.0], c: '#8b9cff', w: 'Hard disks built for constant writing, storing every camera’s video for the retention period.', k: 'Disk health and free space. Retention days = disk space ÷ daily recording size.' },
      { id: 'pcb', n: 'Mainboard', b: [7.2, 4.2, .25], p: [.4, .4, 1.5], e: [0, 0, 3.2], c: '#2f8f6b', w: 'Joins the video processor, memory and the PoE or network ports for the cameras.', k: 'Firmware version. Updates fix many playback and camera-compatibility faults.' },
      { id: 'soc', n: 'Video processor', b: [2.0, 2.0, .7], p: [2.8, 1.0, 1.75], e: [0, 0, 5.2], c: '#4d8dff', w: 'Decodes and records many camera streams at once and serves live view to apps.', k: 'CPU load and the stream settings. Too many high-bitrate cameras overload it.' },
      { id: 'cover', n: 'Top cover and LEDs', b: [8, 5, .6], p: [0, 0, 2.8], e: [0, 0, 9.2], c: '#6c7e9f', w: 'The front LEDs show power, network and disk activity.', k: 'A blinking disk LED means it is recording. Steady or dark is a reason to investigate.' }
    ] },
    ups: { name: 'UPS', short: 'Power backup', parts: [
      { id: 'base', n: 'Housing base', b: [5, 4.6, .5], p: [0, 0, 0], e: [0, 0, 0], c: '#5f7191', w: 'The sturdy base that carries the heavy batteries.', k: 'Place it on a hard, level surface with air space around it.' },
      { id: 'batt', n: 'Battery pack', b: [4.2, 3.4, 2.4], p: [.4, .3, .5], e: [0, 0, 2.0], c: '#c9862e', w: 'Sealed lead-acid or lithium cells that keep devices running during a power cut.', k: 'Battery age. They last three to five years; test runtime yearly.' },
      { id: 'inv', n: 'Inverter board', b: [4.2, 3.2, .3], p: [.4, .4, 2.9], e: [0, 0, 3.6], c: '#2f8f6b', w: 'Turns battery DC back into clean AC and switches over in milliseconds.', k: 'Self-test result and any overload alarm.' },
      { id: 'trans', n: 'Transformer', b: [2.0, 2.0, 1.3], p: [.8, .8, 3.2], e: [0, 0, 5.2], c: '#4d8dff', w: 'Steps the voltage up or down and smooths sags and surges from the supply.', k: 'Heat and humming. A hot, loud transformer means overload.' },
      { id: 'panel', n: 'Display panel', b: [3.2, .6, 1.3], p: [.9, 3.7, .6], e: [0, 1.8, 2.6], c: '#8b9cff', w: 'Shows load, battery level and alarms.', k: 'Load percentage. Stay under about 80 percent for headroom.' },
      { id: 'cover', n: 'Top cover', b: [5, 4.6, .5], p: [0, 0, 4.6], e: [0, 0, 8.4], c: '#6c7e9f', w: 'Encloses everything and vents heat.', k: 'Keep the vents clear.' }
    ] },
    printer: { name: 'Office printer', short: 'Print and scan', parts: [
      { id: 'tray', n: 'Paper tray and base', b: [8, 6, .9], p: [0, 0, 0], e: [0, 0, 0], c: '#5f7191', w: 'Holds the paper stack and feeds one sheet at a time.', k: 'Paper type and tray guides. Most paper jams are the wrong paper or a loose guide.' },
      { id: 'toner', n: 'Toner cartridge', b: [2.6, 2.4, 1.3], p: [.6, .8, .9], e: [-1.4, 1.2, 2.8], c: '#e0556b', w: 'Holds the powder that is fused to the page to make the print.', k: 'Toner level, and use matching cartridges to avoid streaks.' },
      { id: 'fuser', n: 'Fuser unit', b: [3.6, 2.4, 1.3], p: [3.8, .8, .9], e: [1.2, 1.2, 2.8], c: '#c9862e', w: 'Heated rollers that melt toner into the paper.', k: 'Smeared prints or wrinkles point to a worn fuser. Let it cool before touching.' },
      { id: 'feed', n: 'Feed rollers', b: [7, 1.2, .7], p: [.5, 3.8, .9], e: [0, 1.6, 4.6], c: '#8b9cff', w: 'Rubber rollers that pull paper from the tray into the machine.', k: 'Clean or replace glazed rollers when it pulls two sheets or none.' },
      { id: 'scan', n: 'Scanner bed and feeder', b: [8, 6, .9], p: [0, 0, 2.4], e: [0, 0, 7.4], c: '#6c7e9f', w: 'A glass scanner bed with an automatic feeder that copies and scans documents.', k: 'Clean the glass. Streaks on every copy are usually a dirty strip.' }
    ] },
    onu: { name: 'Fibre modem (ONU)', short: 'ISP link', parts: [
      { id: 'base', n: 'Base', b: [5, 4, .4], p: [0, 0, 0], e: [0, 0, 0], c: '#5f7191', w: 'Holds the board and stands or wall-mounts the unit.', k: 'Keep it cool and away from the router’s Wi-Fi.' },
      { id: 'pcb', n: 'Mainboard', b: [4.4, 3.4, .22], p: [.3, .3, .4], e: [0, 0, 1.8], c: '#2f8f6b', w: 'Joins the optical module, processor and Ethernet ports.', k: 'Reboot only after checking the lights; many ISPs lock the config.' },
      { id: 'optic', n: 'Optical module', b: [2.2, 1.0, .6], p: [.6, 2.4, .62], e: [0, 1.6, 3.2], c: '#3dd6e6', w: 'Converts light pulses on the fibre into electrical data and back.', k: 'The PON and LOS lights. A red LOS light means no light from the street: check the fibre.' },
      { id: 'soc', n: 'Processor', b: [1.6, 1.6, .5], p: [2.8, 1.0, .62], e: [0, 0, 4.2], c: '#4d8dff', w: 'Handles the connection to the ISP and passes traffic to your router.', k: 'Firmware is managed by the ISP; report persistent faults to them.' },
      { id: 'cover', n: 'Cover and LEDs', b: [5, 4, .9], p: [0, 0, 1.4], e: [0, 0, 6.8], c: '#6c7e9f', w: 'The case with LEDs for power, PON, LOS and LAN.', k: 'Read the LEDs first: PON steady, LOS off, LAN blinking.' }
    ] }
  };

  /* ---------- shapes (v6): every device is built from real forms, not stacked slabs ----------
     Coordinates are local to a part: x runs to the lower right, y to the lower left, z up.
     Visible faces are the top (+z), the "L" face (largest y) and the "R" face (largest x). */
  const B = (x, y, z, w, d, h, o) => ['box', x, y, z, w, d, h, o || {}];                 /* box */
  const RB = (x, y, z, w, d, h, r, o) => ['rbox', x, y, z, w, d, h, r, o || {}];         /* box with rounded corners */
  const CY = (ax, cx, cy, cz, r, len, o) => ['cyl', ax, cx, cy, cz, r, len, o || {}];    /* cylinder along x, y or z */
  const DM = (cx, cy, cz, r, k, o) => ['dome', cx, cy, cz, r, k, o || {}];               /* dome: k squashes the height */
  const R = (pl, x, y, z, w, h, n, o) => ['rect', pl, x, y, z, w, h, n, o || {}];        /* grid of cut-outs or LEDs on a face */
  const RR = (x, y, z, w, d, r, o) => ['rr', x, y, z, w, d, r, o || {}];                 /* rounded rectangle on a top face */
  const D = (pl, cx, cy, cz, r, o) => ['disc', pl, cx, cy, cz, r, o || {}];              /* circle on a face */
  const PG = (p, o) => ['poly', p, o || {}];                                             /* free flat panel (sloped trays) */
  const HS = (x, y, z, w, d, n) => [B(x, y, z, w, d, .22)].concat(                       /* heat sink: slab and fins */
    Array.from({ length: n }, (_, i) => B(x + .06 + i * (w - .12) / n, y, z + .22, (w - .12) / n * .5, d, .45)));
  const LED = '#4fd39d';

  const GEO = {
    /* Desktop router: flat case, five RJ45 ports on the front, two antennas at the back */
    router: {
      base: { p: [0, 0, 0], b: [8, 5, 1.6], e: [0, 0, 0], o: -1, s: [B(0, 0, 0, 8, 5, .2), B(0, 0, .2, 8, .15, 1.4), B(0, 0, .2, .15, 5, 1.4)] },
      pcb: { p: [.4, .4, .25], b: [7.2, 4.2, .14], e: [0, 0, 2.3] },
      psu: { p: [.7, .6, .39], b: [1.7, 1.3, .7], e: [-.5, 0, 4.0], o: 2.5, s: [B(0, 0, 0, 1.7, 1.3, .3), CY('z', .45, .65, .3, .28, .4), CY('z', 1.22, .65, .3, .28, .4)] },
      cpu: { p: [3.2, .9, .39], b: [1.9, 1.9, .67], e: [0, 0, 4.8], s: HS(0, 0, 0, 1.9, 1.9, 6) },
      ram: { p: [5.7, .9, .39], b: [1.4, 1.0, .22], e: [.8, -.2, 4.0] },
      sw: { p: [1.0, 2.2, .39], b: [1.3, 1.3, .28], e: [-.8, 0, 4.0] },
      eth: { p: [1.2, 3.55, .39], b: [5.6, 1.25, .95], e: [0, .9, 3.6], s: [B(0, 0, 0, 5.6, 1.25, .95), R('L', .15, 1.26, .2, 5.3, .58, 5)] },
      cover: { p: [0, 0, .2], b: [8, 5, 1.6], e: [0, 0, 8.4], s: [CY('z', 1.2, .14, .9, .17, 4.2), CY('z', 6.8, .14, .9, .17, 4.2), CY('z', 1.2, .14, .9, .26, .7), CY('z', 6.8, .14, .9, .26, .7),
        B(7.85, 0, 0, .15, 5, 1.4), B(0, 4.85, 0, 8, .15, 1.4), B(0, 0, 1.4, 8, 5, .2),
        R('L', 1.35, 5.01, .39, 5.3, .58, 5), R('L', .35, 5.01, 1.02, .8, .12, 3, { c: LED }), R('T', 2.2, 1.5, 1.61, 3.6, 1.5, 9)] }
    },
    /* 1U rack switch: rack ears, two rows of RJ45, SFP cages on the right */
    switch: {
      base: { p: [0, 0, 0], b: [10, 4.4, 1.2], e: [0, 0, 0], o: -1, s: [B(0, 0, 0, 10, 4.4, .15), B(0, 0, .15, 10, .12, 1.05), B(0, 0, .15, .12, 4.4, 1.05),
        B(-.75, 4.28, .08, .75, .12, 1.12), R('L', -.55, 4.41, .25, .3, .78, 1, { m: 2, g: .5 })],
        sf: [B(10, 4.28, .08, .75, .12, 1.12), R('L', 10.25, 4.41, .25, .3, .78, 1, { m: 2, g: .5 })] },
      psu: { p: [.4, .4, .15], b: [2.4, 2.2, .85], e: [-.6, 0, 3.2], s: [B(0, 0, 0, 2.4, 2.2, .85), D('T', 1.2, 1.1, .86, .7), D('T', 1.2, 1.1, .87, .18, { c: '#5a8dff' })] },
      pcb: { p: [3.0, .3, .15], b: [6.7, 2.7, .12], e: [0, 0, 2.3] },
      asic: { p: [4.2, .7, .27], b: [1.9, 1.9, .67], e: [0, 0, 4.8], s: HS(0, 0, 0, 1.9, 1.9, 6) },
      cpu: { p: [7.2, .9, .27], b: [1.3, 1.3, .28], e: [.8, 0, 4.0] },
      sfp: { p: [7.9, 3.1, .15], b: [1.8, 1.2, .8], e: [1.0, .9, 3.8], s: [B(0, 0, 0, 1.8, 1.2, .8), R('L', .12, 1.21, .2, 1.56, .46, 2)] },
      ports: { p: [.5, 3.1, .15], b: [7.1, 1.2, .9], e: [0, .9, 3.6], s: [B(0, 0, 0, 7.1, 1.2, .9), R('L', .15, 1.21, .1, 6.8, .72, 12, { m: 2 })] },
      cover: { p: [0, 0, .15], b: [10, 4.4, 1.2], e: [0, 0, 8], s: [B(9.88, 0, 0, .12, 4.4, 1.05), B(0, 4.28, 0, 10, .12, 1.05), B(0, 0, 1.05, 10, 4.4, .15),
        R('L', .65, 4.41, .1, 6.8, .72, 12, { m: 2 }), R('L', 8.02, 4.41, .2, 1.56, .46, 2), R('L', .15, 4.41, .86, .36, .1, 2, { c: LED }),
        R('R', 10.01, .6, .3, 2.6, .5, 9), R('T', 1, .7, 1.21, 8, 1.0, 20)] }
    },
    /* Ceiling access point: a round disc with a low dome and an LED ring */
    ap: {
      mount: { p: [0, 0, 0], b: [6, 6, .25], e: [0, 0, 0], o: -1, s: [CY('z', 3, 3, 0, 2.3, .25), R('T', 2.4, 2.7, .26, 1.2, .6, 1)] },
      pcb: { p: [.6, .6, .4], b: [4.8, 4.8, .12], e: [0, 0, 1.9], s: [CY('z', 2.4, 2.4, 0, 2.45, .12)] },
      pd: { p: [1.2, 3.5, .52], b: [1.5, 1.1, .4], e: [-.8, .5, 3.0], o: 2.5 },
      soc: { p: [2.3, 1.5, .52], b: [1.4, 1.4, .34], e: [-.3, 0, 3.8] },
      radio: { p: [3.8, 2.9, .52], b: [1.4, 1.0, .28], e: [.9, 0, 3.4] },
      ant: { p: [.9, .9, .52], b: [4.2, 4.2, .5], e: [0, 0, 5.2], s: [B(1.6, 0, 0, 1.0, .22, .5), B(0, 1.6, 0, .22, 1.0, .5), B(3.98, 1.6, 0, .22, 1.0, .5), B(1.6, 3.98, 0, 1.0, .22, .5)] },
      dome: { p: [0, 0, .25], b: [6, 6, 1.5], e: [0, 0, 7.6], s: [CY('z', 3, 3, 0, 3, .75), DM(3, 3, .75, 3, .22), D('T', 3, 3, 1.42, .6, { c: LED }), D('T', 3, 3, 1.43, .42)] }
    },
    /* Dome camera: round base, lens inside a clear dome, ring of infrared LEDs */
    camera: {
      base: { p: [0, 0, 0], b: [5.2, 5.2, .9], e: [0, 0, 0], o: -1, s: [CY('y', 2.6, -.7, .45, .3, .9), CY('z', 2.6, 2.6, 0, 2.6, .9)] },
      pcb: { p: [.6, .6, .9], b: [4, 4, .12], e: [0, 0, 1.5], s: [CY('z', 2, 2, 0, 2, .12)] },
      sd: { p: [3.4, 1.6, 1.02], b: [.8, 1.0, .15], e: [1.1, -.6, 2.4], s: [B(0, 0, 0, .8, 1, .15), R('T', .12, .12, .16, .56, .76, 1)] },
      sensor: { p: [1.8, 1.8, 1.02], b: [1.6, 1.6, .2], e: [0, 0, 2.9], s: [B(0, 0, 0, 1.6, 1.6, .2), R('T', .45, .45, .21, .7, .7, 1)] },
      ir: { p: [.9, .9, 1.22], b: [3.4, 3.4, .1], e: [0, 0, 4.0], o: 3.5, s: [CY('z', 1.7, 1.7, 0, 1.7, .1), D('T', 1.7, 1.7, .11, .82)].concat(
        Array.from({ length: 8 }, (_, i) => D('T', 1.7 + Math.cos(i * Math.PI / 4 + .39) * 1.26, 1.7 + Math.sin(i * Math.PI / 4 + .39) * 1.26, .11, .2, { c: '#f2b0b8' }))) },
      lens: { p: [1.9, 1.9, 1.3], b: [1.4, 1.4, 1.25], e: [0, 0, 5.4], s: [CY('z', .7, .7, 0, .7, .85), CY('z', .7, .7, .85, .56, .35), D('T', .7, .7, 1.21, .38)] },
      dome: { p: [0, 0, .9], b: [5.2, 5.2, 2.7], e: [0, 0, 8.6], o: 3.2, s: [CY('z', 2.6, 2.6, 0, 2.6, .45)], sf: [DM(2.6, 2.6, .45, 2.2, 1, { f: 'glass' })] }
    },
    /* Tower PC: upright case, front panel on the right, side panel pulled towards the viewer */
    pc: {
      case: { p: [0, 0, 0], b: [7, 3.2, 7.2], e: [0, 0, 0], o: -1, s: [B(0, 0, 0, 7, 3.2, .25), B(0, 0, .25, 7, .15, 6.7), B(0, 0, .25, .15, 3.2, 6.7)],
        sf: [B(6.8, 0, .25, .2, 3.2, 6.7), B(0, 0, 6.95, 7, 3.2, .25), D('R', 7.01, 1.6, 6.35, .2, { c: LED }), R('R', 7.01, .7, 5.3, 1.8, .4, 2), R('R', 7.01, .5, .8, 2.2, 3.8, 1, { m: 9, g: .4 })] },
      mobo: { p: [.6, .15, 1.0], b: [5.4, .15, 5.5], e: [0, 2.2, 0], o: .5 },
      psu: { p: [.3, .5, .3], b: [2.6, 2.4, 1.5], e: [0, 4.2, 0], s: [B(0, 0, 0, 2.6, 2.4, 1.5), D('L', 1.3, 2.41, .75, .6), D('L', 1.3, 2.42, .75, .16, { c: '#5a8dff' })] },
      drive: { p: [4.4, .5, .4], b: [2.1, 2.2, 1.1], e: [0, 5.2, 0], s: [B(0, 0, 0, 2.1, 2.2, .45), B(0, 0, .62, 2.1, 2.2, .45)] },
      cpu: { p: [2.2, .3, 4.0], b: [1.8, 1.3, 1.8], e: [0, 6.2, 0], s: [B(0, 0, 0, 1.8, 1.3, 1.8), D('L', .9, 1.31, .9, .76), D('L', .9, 1.32, .9, .2, { c: '#5a8dff' })] },
      ram: { p: [4.4, .3, 3.9], b: [.9, .8, 2.0], e: [.3, 7.0, 0], s: [B(0, 0, 0, .14, .8, 2), B(.3, 0, 0, .14, .8, 2), B(.6, 0, 0, .14, .8, 2)] },
      gpu: { p: [.5, .3, 2.5], b: [4.6, 1.6, .55], e: [0, 8.2, 0], s: [B(0, 0, 0, 4.6, 1.6, .55), R('L', .3, 1.61, .12, 4.0, .3, 3)] },
      lid: { p: [.15, 3.05, .25], b: [6.65, .15, 6.7], e: [0, 10.4, 0], s: [B(0, 0, 0, 6.65, .15, 6.7), R('L', 1.0, .16, 3.6, 2.6, 2.4, 9)] }
    },
    /* Laptop: wedge base with keyboard and touchpad, upright screen on hinges */
    laptop: {
      base: { p: [0, 0, 0], b: [9, 6, .3], e: [0, 0, 0], o: -1, s: [RB(0, 0, 0, 9, 6, .3, .4), RR(.25, .25, .301, 8.5, 5.5, .3, { f: 'right' })] },
      lid: { p: [0, 0, .6], b: [9, .3, 5.8], e: [0, -1.4, 4.2], o: -.5, s: [CY('x', 1.0, .15, .02, .16, 1.3), CY('x', 6.7, .15, .02, .16, 1.3), B(0, 0, .1, 9, .3, 5.7), R('L', .35, .31, .45, 8.3, 5.0, 1), D('L', 4.5, .31, 5.62, .07, { c: '#5a8dff' })] },
      batt: { p: [1.2, 3.3, .12], b: [6.6, 2.2, .2], e: [0, .8, 1.7] },
      mobo: { p: [.6, .5, .12], b: [7.8, 2.5, .1], e: [0, 0, 2.7] },
      cpu: { p: [4.8, .8, .22], b: [2.2, 1.8, .25], e: [.6, 0, 4.2], s: [B(0, 0, 0, 2.2, 1.8, .25), D('T', 1.5, .9, .26, .7), D('T', 1.5, .9, .27, .16, { c: '#5a8dff' })] },
      ssd: { p: [1.3, .9, .22], b: [2.2, .8, .12], e: [-.6, 0, 4.2] },
      deck: { p: [0, 0, .3], b: [9, 6, .3], e: [0, 0, 6.2], s: [RB(0, 0, 0, 9, 6, .3, .4), R('T', .6, .75, .301, 7.8, 2.9, 14, { m: 5, g: .18 }), R('T', 3.3, 4.15, .301, 2.4, 1.4, 1)] }
    },
    /* Smartphone: thin rounded slab, glass front, side buttons */
    phone: {
      back: { p: [0, 0, 0], b: [3.4, 7, .34], e: [0, 0, 0], o: -1, s: [RB(0, 0, 0, 3.4, 7, .34, .5), RR(.18, .18, .341, 3.04, 6.64, .38, { f: 'right' }), B(3.4, 1.5, .1, .07, 1.0, .14), B(3.4, 2.9, .1, .07, .55, .14)] },
      batt: { p: [.35, 2.7, .1], b: [2.7, 3.6, .16], e: [0, 0, 1.5], s: [RB(0, 0, 0, 2.7, 3.6, .16, .2)] },
      pcb: { p: [.35, .45, .1], b: [2.7, 2.0, .08], e: [0, -.2, 2.9] },
      soc: { p: [.6, .95, .18], b: [1.1, 1.1, .12], e: [-.2, -.2, 4.3] },
      cam: { p: [1.95, .6, .18], b: [1.0, 1.5, .2], e: [.4, -.2, 5.6], s: [RB(0, 0, 0, 1.0, 1.5, .2, .28), D('T', .5, .45, .21, .3), D('T', .5, 1.05, .21, .3)] },
      disp: { p: [.1, .1, .34], b: [3.2, 6.8, .06], e: [0, 0, 6.9], s: [RB(0, 0, 0, 3.2, 6.8, .06, .42), RR(.1, .1, .061, 3.0, 6.6, .34)] },
      glass: { p: [0, 0, .4], b: [3.4, 7, .08], e: [0, 0, 8.4], s: [RB(0, 0, 0, 3.4, 7, .08, .5), RR(.14, .14, .081, 3.12, 6.72, .38), D('T', 1.7, .5, .082, .1, { c: '#5a8dff' })] }
    },
    /* 2U rack server: rack ears, eight front drive bays, twin power supplies */
    server: {
      base: { p: [0, 0, 0], b: [10, 6, 1.7], e: [0, 0, 0], o: -1, s: [B(0, 0, 0, 10, 6, .15), B(0, 0, .15, 10, .12, 1.4), B(0, 0, .15, .12, 6, 1.4),
        B(-.7, 5.88, .08, .7, .12, 1.62), R('L', -.5, 6.01, .3, .3, 1.2, 1, { m: 3, g: .5 })],
        sf: [B(10, 5.88, .08, .7, .12, 1.62), R('L', 10.2, 6.01, .3, .3, 1.2, 1, { m: 3, g: .5 })] },
      psu: { p: [.4, .3, .15], b: [2.6, 2.6, 1.2], e: [-.6, 0, 3.4], s: [B(0, 0, 0, 1.24, 2.6, 1.2), B(1.36, 0, 0, 1.24, 2.6, 1.2), D('T', .62, 1.3, 1.21, .45), D('T', 1.98, 1.3, 1.21, .45)] },
      pcb: { p: [3.2, .3, .15], b: [6.4, 3.6, .12], e: [0, 0, 2.3], o: 1.5 },
      drives: { p: [.3, 4.6, .15], b: [9.4, 1.3, 1.4], e: [0, 1.1, 3.2], o: 5.5, s: [B(0, 0, 0, 9.4, 1.3, 1.4), R('L', .15, 1.31, .12, 9.1, 1.16, 8, { g: .12 }), R('L', .3, 1.32, 1.08, 9.1, .08, 8, { c: LED, g: .8 })] },
      cpu: { p: [4.0, .8, .27], b: [2, 2, .67], e: [0, 0, 4.8], s: HS(0, 0, 0, 2, 2, 7) },
      ram: { p: [6.8, .7, .27], b: [2.4, 2.4, .6], e: [.8, 0, 4.0], s: Array.from({ length: 6 }, (_, i) => B(i * .42, 0, 0, .14, 2.4, .6)) },
      cover: { p: [0, 0, .15], b: [10, 6, 1.55], e: [0, 0, 8.2], s: [B(9.88, 0, 0, .12, 6, 1.4), B(0, 0, 1.4, 10, 4.6, .15),
        R('T', 1, 3.1, 1.551, 8, .9, 24, { g: .45 }), R('T', .4, .5, 1.551, 9.2, .06, 1), R('R', 10.01, .6, .4, 3.2, .6, 10)] }
    },
    /* NVR: low desktop recorder, two surveillance disks inside, status LEDs and USB on the front */
    nvr: {
      base: { p: [0, 0, 0], b: [8, 5.4, 1.5], e: [0, 0, 0], o: -1, s: [B(0, 0, 0, 8, 5.4, .15), B(0, 0, .15, 8, .12, 1.2), B(0, 0, .15, .12, 5.4, 1.2)] },
      psu: { p: [.4, .4, .15], b: [2.0, 1.6, .8], e: [-.5, 0, 3.0] },
      pcb: { p: [2.8, .3, .15], b: [4.9, 2.0, .12], e: [0, 0, 3.4], o: 1.5 },
      disks: { p: [.6, 2.5, .15], b: [4.6, 2.5, .6], e: [0, .4, 2.6], o: 4.5, s: [B(0, 0, 0, 2.2, 2.5, .6), B(2.4, 0, 0, 2.2, 2.5, .6), D('T', 1.1, 1.15, .61, .85), D('T', 3.5, 1.15, .61, .85),
        D('T', 1.1, 1.15, .62, .2, { c: '#5a8dff' }), D('T', 3.5, 1.15, .62, .2, { c: '#5a8dff' })] },
      soc: { p: [4.2, .5, .27], b: [1.5, 1.5, .67], e: [0, 0, 5.0], s: HS(0, 0, 0, 1.5, 1.5, 5) },
      cover: { p: [0, 0, .15], b: [8, 5.4, 1.35], e: [0, 0, 7.8], s: [B(7.88, 0, 0, .12, 5.4, 1.2), B(0, 5.28, 0, 8, .12, 1.2), B(0, 0, 1.2, 8, 5.4, .15),
        R('L', .5, 5.41, .78, 1.3, .12, 4, { c: LED }), R('L', 5.9, 5.41, .3, 1.0, .32, 2), D('L', 7.3, 5.41, .6, .16, { c: LED }),
        R('R', 8.01, 1.0, .35, 3.4, .5, 10), R('T', 1.5, 1.2, 1.36, 5, 1.6, 12)] }
    },
    /* Tower UPS: battery and transformer low down, display and button on the front */
    ups: {
      base: { p: [0, 0, 0], b: [3.2, 5.4, 4.6], e: [0, 0, 0], o: -1, s: [B(0, 0, 0, 3.2, 5.4, .2), B(0, 0, .2, 3.2, .12, 4.2), B(0, 0, .2, .12, 5.4, 4.2)] },
      trans: { p: [.5, .4, .2], b: [2.2, 1.6, 1.7], e: [0, 0, 6.6], o: .5, s: [B(0, 0, 0, 2.2, 1.6, 1.7), R('L', .2, 1.61, .25, 1.8, 1.2, 6), R('T', .2, .2, 1.71, 1.8, 1.2, 6)] },
      batt: { p: [.4, 2.3, .2], b: [2.4, 2.7, 2.2], e: [0, .5, 5.2], s: [B(0, 0, 0, 2.4, 2.7, 2.2), B(.4, .5, 2.2, .35, .35, .16), B(1.65, .5, 2.2, .35, .35, .16)] },
      inv: { p: [.4, .4, 2.7], b: [2.4, 4.4, .12], e: [0, 0, 8.4] },
      panel: { p: [.6, 4.85, 2.9], b: [2.0, .35, 1.1], e: [0, .7, 9.8], s: [B(0, 0, 0, 2.0, .35, 1.1), R('L', .25, .36, .4, 1.5, .55, 1)] },
      cover: { p: [0, 0, .2], b: [3.2, 5.4, 4.4], e: [0, 0, 12.4], s: [B(3.08, 0, 0, .12, 5.4, 4.2), B(0, 5.28, 0, 3.2, .12, 4.2), B(0, 0, 4.2, 3.2, 5.4, .2),
        R('L', .85, 5.41, 3.1, 1.5, .55, 1), D('L', 1.6, 5.41, 2.5, .2, { c: LED }), R('L', .6, 5.41, .5, 2.0, 1.2, 1, { m: 6, g: .4 }), R('R', 3.21, 1.0, 1.0, 3.4, 1.4, 12)] }
    },
    /* Laser multifunction printer: paper cassette, output slot, scanner with document feeder */
    printer: {
      tray: { p: [0, 0, 0], b: [8, 6.4, 2.8], e: [0, 0, 0], o: -1, s: [B(0, 0, 0, 8, 6.4, 1.0), R('L', .6, 6.41, .22, 6.8, .56, 1), R('L', 3.3, 6.42, .42, 1.4, .14, 1, { c: '#5a8dff' }),
        B(0, 0, 1.0, 8, .15, 1.8), B(0, 0, 1.0, .15, 6.4, 1.8)],
        sf: [PG([[.5, 6.3, 1.55], [7.5, 6.3, 1.55], [7.5, 3.4, 2.3], [.5, 3.4, 2.3]]), PG([[1.7, 7.0, 1.42], [6.3, 7.0, 1.42], [6.3, 4.0, 2.2], [1.7, 4.0, 2.2]], { c: '#c9d6ee' }),
          B(7.85, 0, 1.0, .15, 6.4, 1.8), B(0, 6.25, 1.0, 8, .15, .55)] },
      toner: { p: [.6, .8, 1.0], b: [3.0, 1.3, 1.3], e: [-.4, 0, 4.4], s: [CY('x', 0, .65, .65, .62, 3.0)] },
      fuser: { p: [4.2, .8, 1.0], b: [3.2, 2.2, 1.25], e: [.6, 0, 4.4], s: [B(0, 0, 0, 3.2, 2.2, .5), CY('x', .1, .65, .85, .36, 3.0), CY('x', .1, 1.5, .85, .36, 3.0)] },
      feed: { p: [.6, 3.5, 1.05], b: [6.8, .8, .7], e: [0, .5, 5.6], s: [CY('x', 0, .4, .35, .12, 6.8), CY('x', .7, .4, .35, .33, .7), CY('x', 3.05, .4, .35, .33, .7), CY('x', 5.4, .4, .35, .33, .7)] },
      scan: { p: [0, 0, 2.8], b: [8, 6.4, 2.0], e: [0, 0, 7.2], s: [B(0, 0, 0, 8, 6.4, .75), R('L', .3, 6.41, .34, 7.4, .07, 1),
        B(.4, .4, .75, 7.2, 3.6, .5), PG([[1.3, 3.8, 1.25], [6.7, 3.8, 1.25], [6.7, 1.2, 2.0], [1.3, 1.2, 2.0]]), PG([[2.0, 3.5, 1.36], [6.0, 3.5, 1.36], [6.0, .9, 2.12], [2.0, .9, 2.12]], { c: '#c9d6ee' }),
        B(5.0, 4.9, .75, 2.6, 1.2, .22), R('T', 5.2, 5.05, .98, 1.1, .9, 1), R('T', 6.5, 5.1, .98, .9, .8, 3, { m: 2, c: '#5a8dff' })] }
    },
    /* Fibre ONU: small box, Wi-Fi antennas at the back, green SC fibre port on the side */
    onu: {
      base: { p: [0, 0, 0], b: [5, 4, 1.1], e: [0, 0, 0], o: -1, s: [B(0, 0, 0, 5, 4, .15), B(0, 0, .15, 5, .12, .8), B(0, 0, .15, .12, 4, .8)] },
      pcb: { p: [.3, .3, .15], b: [4.4, 3.2, .1], e: [0, 0, 1.9] },
      optic: { p: [3.4, 1.2, .25], b: [1.3, .9, .5], e: [.9, 0, 3.0], s: [B(0, 0, 0, 1.3, .9, .5), CY('x', 1.3, .45, .25, .17, .22)] },
      soc: { p: [1.2, 1.0, .25], b: [1.3, 1.3, .32], e: [0, 0, 3.8] },
      cover: { p: [0, 0, .15], b: [5, 4, .95], e: [0, 0, 6.4], s: [CY('z', .9, .12, .4, .14, 3.4), CY('z', 4.1, .12, .4, .14, 3.4), CY('z', .9, .12, .4, .22, .6), CY('z', 4.1, .12, .4, .22, .6),
        B(4.88, 0, 0, .12, 4, .8), B(0, 3.88, 0, 5, .12, .8), B(0, 0, .8, 5, 4, .15),
        R('T', .6, 3.2, .951, 2.8, .2, 5, { c: LED, g: .5 }), D('R', 5.01, 1.65, .35, .2, { c: LED }), R('R', 5.01, 2.3, .15, 1.2, .45, 2), R('T', 1.2, 1.0, .951, 2.6, 1.2, 8)] }
    }
  };
  /* Translated device names and explanations come from the page dictionary (js.dx); the English above is the fallback. */
  Object.keys(DEVICES).forEach(k => {
    const T = L.dx && L.dx[k]; if (!T) return;
    if (T.name) DEVICES[k].name = T.name;
    if (T.short) DEVICES[k].short = T.short;
    DEVICES[k].parts.forEach(pt => { const p = T.parts && T.parts[pt.id]; if (!p) return; if (p.n) pt.n = p.n; if (p.w) pt.w = p.w; if (p.k) pt.k = p.k; });
  });
  Object.keys(GEO).forEach(k => DEVICES[k].parts.forEach((pt, i) => { Object.assign(pt, GEO[k][pt.id]); if (!GEO[k][pt.id] || GEO[k][pt.id].o == null) pt.o = i; }));

  /* ---------- geometry ---------- */
  const proj = (x, y, z) => [(x - y) * C, (x + y) * H - z];
  const cur = (pt, t) => [pt.p[0] + pt.e[0] * t, pt.p[1] + pt.e[1] * t, pt.p[2] + pt.e[2] * t];
  const P2 = (a) => a.map(v => proj(v[0], v[1], v[2]));
  const hull = (P) => {                                                                  /* convex outline of projected points */
    const p = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    for (const q of p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
    for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
    return lo.slice(0, -1).concat(up.slice(0, -1));
  };
  const ring = (ax, cx, cy, cz, r, n = 30) => Array.from({ length: n }, (_, i) => {
    const a = i / n * Math.PI * 2, u = Math.cos(a) * r, v = Math.sin(a) * r;
    return ax === 'z' ? [cx + u, cy + v, cz] : ax === 'x' ? [cx, cy + u, cz + v] : [cx + u, cy, cz + v];
  });
  const corners = (x, y, z, w, d, r) => [[x + r, y + r], [x + w - r, y + r], [x + w - r, y + d - r], [x + r, y + d - r]].flatMap(c => ring('z', c[0], c[1], z, r, 20));
  const CLS = { top: 'dx-f-top', left: 'dx-f-left', right: 'dx-f-right', deco: 'dx-deco', led: 'dx-deco dx-led', glass: 'dx-f-top dx-glass' };

  /* one shape -> the flat faces that draw it */
  function faces(pr) {
    const k = pr[0], o = pr[pr.length - 1];
    const F = (pts, f) => ({ pts, f: o.f || f, c: o.c });
    if (k === 'box') {
      const [, x, y, z, w, d, h] = pr;
      return [F(P2([[x, y + d, z + h], [x + w, y + d, z + h], [x + w, y + d, z], [x, y + d, z]]), 'left'),
        F(P2([[x + w, y, z + h], [x + w, y + d, z + h], [x + w, y + d, z], [x + w, y, z]]), 'right'),
        F(P2([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]]), 'top')];
    }
    if (k === 'rbox') {
      const [, x, y, z, w, d, h, r] = pr;
      return [F(hull(P2(corners(x, y, z, w, d, r).concat(corners(x, y, z + h, w, d, r)))), 'left'), F(hull(P2(corners(x, y, z + h, w, d, r))), 'top')];
    }
    if (k === 'cyl') {
      const [, ax, cx, cy, cz, r, len] = pr;
      const a = ring(ax, cx, cy, cz, r), b = ring(ax, cx + (ax === 'x' ? len : 0), cy + (ax === 'y' ? len : 0), cz + (ax === 'z' ? len : 0), r);
      return [F(hull(P2(a.concat(b))), ax === 'z' ? 'left' : 'top'), F(P2(b), ax === 'z' ? 'top' : ax === 'x' ? 'right' : 'left')];
    }
    if (k === 'dome') {
      const [, cx, cy, cz, r, kz] = pr, pts = [];
      for (let i = 0; i <= 14; i++) { const ph = i / 14 * Math.PI / 2; pts.push(...ring('z', cx, cy, cz + Math.sin(ph) * r * kz, Math.cos(ph) * r, 36)); }
      return [F(hull(P2(pts)), 'top')];
    }
    if (k === 'rr') { const [, x, y, z, w, d, r] = pr; return [F(hull(P2(corners(x, y, z, w, d, r))), o.c ? 'led' : 'deco')]; }
    if (k === 'disc') { const [, pl, cx, cy, cz, r] = pr; return [F(P2(ring(pl === 'T' ? 'z' : pl === 'L' ? 'y' : 'x', cx, cy, cz, r, 26)), o.c ? 'led' : 'deco')]; }
    if (k === 'poly') return [F(P2(pr[1]), o.c ? 'led' : 'top')];
    if (k === 'rect') {
      const [, pl, x, y, z, w, h, n] = pr, N = n || 1, M = o.m || 1, g = o.g == null ? .24 : o.g, out = [];
      const cw = w / N, ch = h / M, gu = N > 1 ? cw * g / 2 : 0, gv = M > 1 ? ch * g / 2 : 0;
      for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
        const u0 = i * cw + gu, u1 = (i + 1) * cw - gu, v0 = j * ch + gv, v1 = (j + 1) * ch - gv;
        out.push(F(P2(pl === 'T' ? [[x + u0, y + v0, z], [x + u1, y + v0, z], [x + u1, y + v1, z], [x + u0, y + v1, z]]
          : pl === 'L' ? [[x + u0, y, z + v1], [x + u1, y, z + v1], [x + u1, y, z + v0], [x + u0, y, z + v0]]
            : [[x, y + u0, z + v1], [x, y + u1, z + v1], [x, y + u1, z + v0], [x, y + u0, z + v0]]), o.c ? 'led' : 'deco'));
      }
      return out;
    }
    return [];
  }

  /* ---------- one drawable device ---------- */
  function createModel(svg, key, opt) {
    const dev = DEVICES[key];
    const W = opt.w, Hh = opt.h, padR = opt.labels ? 230 : 0;
    const mk = (tag, attrs) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); return n; };
    const shapes = dev.parts.map(pt => ({ pt, back: (pt.s || [B(0, 0, 0, pt.b[0], pt.b[1], pt.b[2])]).flatMap(faces), front: (pt.sf || []).flatMap(faces) }));

    /* scale so the assembled and the fully exploded device both fit the stage */
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    shapes.forEach(sh => (opt.fitT || [0, 1]).forEach(t => {
      const o = proj(...cur(sh.pt, t));
      sh.back.concat(sh.front).forEach(fc => fc.pts.forEach(q => { x0 = Math.min(x0, q[0] + o[0]); x1 = Math.max(x1, q[0] + o[0]); y0 = Math.min(y0, q[1] + o[1]); y1 = Math.max(y1, q[1] + o[1]); }));
    }));
    const s = Math.min((W - padR - 24) / (x1 - x0), (Hh - 24) / (y1 - y0));
    const f = { s, ox: 12 - x0 * s + ((W - padR - 24) - (x1 - x0) * s) / 2, oy: 12 - y0 * s + ((Hh - 24) - (y1 - y0) * s) / 2, right: 12 + (x1 - x0) * s + ((W - padR - 24) - (x1 - x0) * s) / 2 };

    svg.setAttribute('viewBox', `0 0 ${W} ${Hh}`);
    svg.textContent = '';
    const gLead = mk('g', { 'class': 'dx-leads' }), gParts = mk('g', {}), gLab = mk('g', { 'class': 'dx-labels' });
    svg.append(gLead, gParts, gLab);
    const group = (pt, list, main) => {
      const g = mk('g', { 'class': 'dx-part', 'data-id': pt.id, tabindex: opt.interactive && main ? '0' : '-1' });
      if (opt.interactive && main) { g.setAttribute('role', 'button'); g.setAttribute('aria-label', pt.n); }
      list.forEach(fc => {
        const q = mk('polygon', { 'class': CLS[fc.f] || CLS.top, points: fc.pts.map(v => (v[0] * s).toFixed(1) + ',' + (v[1] * s).toFixed(1)).join(' ') });
        if (fc.f === 'led') q.style.fill = fc.c;
        g.append(q);
      });
      return g;
    };
    const items = shapes.map(sh => {
      const pt = sh.pt, g = group(pt, sh.back, true), gf = sh.front.length ? group(pt, sh.front, false) : null;
      const lead = mk('line', { 'class': 'dx-lead' });
      gLead.append(lead);
      let lab = null, con = null;
      if (opt.labels) {
        con = mk('polyline', { 'class': 'dx-con', fill: 'none' });
        lab = mk('text', { 'class': 'dx-lab', 'text-anchor': 'start' });
        lab.textContent = pt.n;
        gLab.append(con, lab);
      }
      return { pt, g, gf, lead, lab, con };
    });
    /* fixed painting order: back to front, then the panels that sit in front of everything */
    const ordered = items.slice().sort((a, b) => a.pt.o - b.pt.o);
    ordered.forEach(it => gParts.append(it.g));
    ordered.forEach(it => { if (it.gf) gParts.append(it.gf); });

    function render(t, active) {
      items.forEach(it => {
        const [x, y, z] = cur(it.pt, t), [w, d, h] = it.pt.b;
        const o = proj(x, y, z), tr = `translate(${(o[0] * f.s + f.ox).toFixed(1)} ${(o[1] * f.s + f.oy).toFixed(1)})`;
        [it.g, it.gf].forEach(g => { if (!g) return; g.setAttribute('transform', tr); g.classList.toggle('is-on', active === it.pt.id); g.classList.toggle('is-dim', !!active && active !== it.pt.id); });
        const c0 = proj(it.pt.p[0] + w / 2, it.pt.p[1] + d / 2, it.pt.p[2] + h / 2), c1 = proj(x + w / 2, y + d / 2, z + h / 2);
        it.lead.setAttribute('x1', (c0[0] * f.s + f.ox).toFixed(1)); it.lead.setAttribute('y1', (c0[1] * f.s + f.oy).toFixed(1));
        it.lead.setAttribute('x2', (c1[0] * f.s + f.ox).toFixed(1)); it.lead.setAttribute('y2', (c1[1] * f.s + f.oy).toFixed(1));
        it.lead.style.opacity = (clamp(t * 3) * .5).toFixed(2);
      });
      if (opt.labels) {
        /* labels sit in a right-hand column, spaced so they never overlap */
        const want = items.map(it => { const [x, y, z] = cur(it.pt, t), [w, d, h] = it.pt.b; const c1 = proj(x + w / 2, y + d / 2, z + h / 2); const r = proj(x + w, y + d / 2, z + h / 2); return { it, y: c1[1] * f.s + f.oy, rx: r[0] * f.s + f.ox, ry: r[1] * f.s + f.oy }; }).sort((a, b) => a.y - b.y);
        const GAP = 21; for (let i = 1; i < want.length; i++) want[i].ly = Math.max(want[i].y, (want[i - 1].ly ?? want[i - 1].y) + GAP); want[0].ly = want[0].y;
        const over = want[want.length - 1].ly - (Hh - 14); if (over > 0) want.forEach(w => w.ly -= over);
        const op = clamp((t - .2) * 3).toFixed(2), lx = f.right + 26;
        want.forEach(w => {
          w.it.lab.setAttribute('x', lx.toFixed(1)); w.it.lab.setAttribute('y', (w.ly + 5).toFixed(1)); w.it.lab.style.opacity = op;
          w.it.lab.classList.toggle('is-on', active === w.it.pt.id);
          w.it.con.setAttribute('points', `${w.rx.toFixed(1)},${w.ry.toFixed(1)} ${(lx - 14).toFixed(1)},${w.ly.toFixed(1)} ${(lx - 5).toFixed(1)},${w.ly.toFixed(1)}`);
          w.it.con.style.opacity = (op * .8).toFixed(2); w.it.con.classList.toggle('is-on', active === w.it.pt.id);
        });
      }
    }
    return { items, render, dev };
  }

  /* ---------- Device Explorer section ---------- */
  function initExplorer() {
    const tabs = document.getElementById('dx-tabs'), svg = document.getElementById('dx-svg'),
      panel = document.getElementById('dx-panel'), range = document.getElementById('dx-range'),
      list = document.getElementById('dx-parts'), stage = document.getElementById('dx-stage');
    if (!tabs || !svg || !panel || !range || !list) return;
    let key = 'router', t = 0, active = null, model = null, touched = false, pinned = null;

    const setPanel = (id) => {
      const pt = id && DEVICES[key].parts.find(p => p.id === id);
      panel.classList.toggle('is-idle', !pt);
      panel.innerHTML = '';
      if (!pt) { const h = document.createElement('p'); h.className = 'dx-hint'; h.textContent = L.exHint; panel.append(h); return; }
      const h = document.createElement('h3'); h.textContent = pt.n;
      const a = document.createElement('p'); a.innerHTML = '<b></b> '; a.firstChild.textContent = L.exWhat; a.append(pt.w);
      const b = document.createElement('p'); b.innerHTML = '<b></b> '; b.firstChild.textContent = L.exCheck; b.append(pt.k);
      panel.append(h, a, b);
    };
    const setActive = (id) => { active = id; setPanel(id); model.render(t, active); list.querySelectorAll('button').forEach(bt => bt.classList.toggle('is-on', bt.dataset.id === id)); };
    const setT = (v) => { t = clamp(v); range.value = Math.round(t * 100); range.style.setProperty('--p', Math.round(t * 100) + '%'); model.render(t, active); };

    function build() {
      model = createModel(svg, key, { w: 760, h: 520, labels: true, interactive: true });
      list.textContent = '';
      DEVICES[key].parts.slice().reverse().forEach(pt => {
        const li = document.createElement('li'), bt = document.createElement('button');
        bt.type = 'button'; bt.dataset.id = pt.id; bt.textContent = pt.n;
        bt.addEventListener('mouseenter', () => setActive(pt.id));
        bt.addEventListener('focus', () => setActive(pt.id));
        bt.addEventListener('mouseleave', () => setActive(pinned));
        bt.addEventListener('click', () => { pinned = pt.id; setActive(pt.id); });
        li.append(bt); list.append(li);
      });
      model.items.forEach(it => [it.g, it.gf].forEach(g => {
        if (!g) return;
        g.addEventListener('mouseenter', () => setActive(it.pt.id));
        g.addEventListener('focus', () => setActive(it.pt.id));
        g.addEventListener('click', () => { pinned = it.pt.id; setActive(it.pt.id); });
      }));
      svg.onmouseleave = () => setActive(pinned);
      active = null; pinned = null; setPanel(null); model.render(t, null);
      svg.setAttribute('aria-label', DEVICES[key].name + ': ' + L.exBar);
    }

    Object.keys(DEVICES).forEach((k, i, arr) => {
      const b = document.createElement('button');
      b.type = 'button'; b.setAttribute('role', 'tab'); b.id = 'dx-tab-' + k; b.setAttribute('aria-selected', k === key ? 'true' : 'false'); b.tabIndex = k === key ? 0 : -1;
      b.innerHTML = '<span></span><small></small>'; b.firstChild.textContent = DEVICES[k].name; b.lastChild.textContent = DEVICES[k].short;
      b.addEventListener('click', () => select(k));
      b.addEventListener('keydown', (e) => {
        const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
        if (!d) return; e.preventDefault();
        const n = arr[(i + d + arr.length) % arr.length]; select(n); document.getElementById('dx-tab-' + n).focus();
      });
      tabs.append(b);
    });
    function select(k) {
      key = k; tabs.querySelectorAll('button').forEach(b => { const on = b.id === 'dx-tab-' + k; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
      build();
    }
    range.addEventListener('input', () => { touched = true; setT(range.value / 100); });
    build(); setT(0);

    /* gentle first-view hint: open to ~40% once, unless the visitor already used the bar */
    if (!reduce.matches && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver((en) => {
        if (!en[0].isIntersecting) return; io.disconnect();
        if (touched) return;
        const t0 = performance.now();
        (function step(now) { if (touched) return; const p = clamp((now - t0) / 1400); setT(ease(p) * .42); if (p < 1) requestAnimationFrame(step); })(t0);
      }, { threshold: .45 });
      io.observe(stage || svg);
    }
  }

  const start = () => { initExplorer(); };
  if (document.readyState !== 'loading') start(); else document.addEventListener('DOMContentLoaded', start);
})();
