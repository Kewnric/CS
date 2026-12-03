/* ============================================================
   NOTEBOOK-STARTER-SRWE.JS — CCNA 2 (SRWE) practice final, 56 questions
   ------------------------------------------------------------
   Data only, read by notebook-starter.js. Written in the notebook import
   format (notebook-import.js), so nbParseImport builds the questions and
   tools/test-notebook-starter.js checks every one has a gradable answer.

   One question per course topic, in the order of the public SRWE practice
   final's items 1-56, each written fresh here: our own wording, scenarios,
   choices and explanations. Item 23 is missing from that list, so 23 is an
   STP root bridge question of our own. Exhibits are written out as text in the
   question, because a notebook question has no picture of them.
   ============================================================ */

const NB_STARTER_SRWE_TEXT = `
1. You are setting up inter-VLAN routing with one router interface split into subinterfaces (router-on-a-stick). The switch reaches that router through Fa0/24. How must Fa0/24 be configured? [MCQ]
A. As an access port in the native VLAN
B. As a trunk port (switchport mode trunk)
C. As a PortFast edge port
D. As a routed port (no switchport)
Answer: B
Explanation: The one router link has to carry frames from every VLAN, each with its 802.1Q tag, so the switch side must be a trunk. An access port would deliver only one VLAN to the router.

2. Router-on-a-stick uses subinterfaces G0/0.10 (VLAN 10) and G0/0.20 (VLAN 20), and the switch uplink to the router is a working trunk. PC1 on Fa0/5 belongs in VLAN 10 and PC2 on Fa0/6 in VLAN 20, but show vlan brief lists both Fa0/5 and Fa0/6 under VLAN 1. Why can PC1 not reach PC2? [MCQ]
A. The uplink should be an access port, not a trunk
B. The host ports were never assigned to their VLANs with switchport access vlan
C. Each subinterface needs its own no shutdown command
D. Inter-VLAN routing needs one physical router port per VLAN
Answer: B
Explanation: Both hosts are still in VLAN 1, which has no subinterface acting as its gateway. Put Fa0/5 in VLAN 10 and Fa0/6 in VLAN 20 (switchport access vlan 10 / 20) and the router can route between them.

3. Routing between VLANs 10, 20 and 30 fails. The router's G0/1 has three correctly addressed subinterfaces. On the switch, show interfaces fa0/1 switchport (the port to the router) reports Administrative Mode: static access and Access Mode VLAN: 1. What should be fixed? [MCQ]
A. Give each switch access port an IP address
B. Configure Fa0/1 as a trunk
C. Remove encapsulation dot1q from the subinterfaces
D. Change the native VLAN on every host port
Answer: B
Explanation: As an access port, Fa0/1 only carries VLAN 1, so the router never sees VLANs 10, 20 and 30. switchport mode trunk on Fa0/1 lets all three reach their subinterfaces.

4. Without telling IT, an employee plugs a cheap wireless router into the network jack in their office so visitors can get onto the company LAN. Which threat does this create? [MCQ]
A. Evil twin man-in-the-middle
B. Rogue access point
C. Denial of service
D. MAC address spoofing
Answer: B
Explanation: Any access point added to the network without authorization is a rogue AP. It opens a way into the LAN that skips the company's own wireless security.

5. For a home Wi-Fi network, which security mode and encryption pairing is the recommended best practice? [MCQ]
A. WEP with RC4
B. WPA with TKIP
C. WPA2-Personal with AES
D. Open authentication with MAC filtering
Answer: C
Explanation: WPA2 with AES (CCMP) is the strong choice for home users. WEP and TKIP are broken or deprecated, and MAC filtering is easily bypassed.

6. A laptop's wireless NIC needs to find nearby access points. Which two methods can it use? (Choose two.) [Multi]
A. Listen for the beacon frames that APs send out (passive mode)
B. Send a probe request and wait for probe responses (active mode)
C. Send a DHCP discover to the AP
D. Broadcast an ARP request for the AP's MAC address
E. Open a TCP session to the AP's management address
Answer: A, B
Explanation: In passive mode the client listens for beacons that advertise the SSID. In active mode it sends probe requests, either for a named SSID or for any, and APs answer with probe responses.

7. Type the destination prefix (address and prefix length) used in an IPv6 default static route. [Ident]
Answer: ::/0 | ::0/0
Hint: The IPv4 version is 0.0.0.0/0.
Explanation: ::/0 matches every IPv6 address, so it is the default route, just as 0.0.0.0/0 is for IPv4.

8. Match each part of this routing table entry to what it means: O 10.20.30.0/24 [110/65] via 192.168.1.2, 00:12:44, Serial0/0/0 [Match]
O -> How the route was learned (OSPF)
10.20.30.0/24 -> The destination network
110 -> The administrative distance
65 -> The metric (OSPF cost)
192.168.1.2 -> The next-hop router address
00:12:44 -> How long since the route was last updated
Serial0/0/0 -> The exit interface

9. R1's routing table holds: O 10.5.8.0/26 via 10.1.1.1, Serial0/0/0; O 10.5.8.64/26 via 10.1.1.5, Serial0/0/1; C 10.5.8.128/26 is directly connected, GigabitEthernet0/0; C 10.5.8.192/27 is directly connected, GigabitEthernet0/1. There is no gateway of last resort. Out which interface does R1 forward a packet for 10.5.8.100? [MCQ]
A. Serial0/0/0
B. Serial0/0/1
C. GigabitEthernet0/0
D. GigabitEthernet0/1
E. None; the packet is dropped
Answer: B
Explanation: A /26 holds 64 addresses, so 10.5.8.64/26 covers .64 to .127. 10.5.8.100 falls in it, and that OSPF route leaves through Serial0/0/1.

10. Match each component of a dynamic routing protocol to what it does. [Match]
Data structures -> Tables or databases the protocol keeps in RAM
Routing protocol messages -> What routers exchange to find neighbors and share network information
Algorithm -> The step-by-step procedure that chooses the best path

11. An attacker floods a switch with frames from thousands of fake source MAC addresses until its MAC address table is full. How does the switch then handle frames for destinations it has not learned? [MCQ]
A. It drops every frame whose destination is not already in the table
B. It floods them as unknown unicasts out every port in the same VLAN
C. It floods them out every port on every VLAN
D. It shuts down the attacking port by default
Answer: B
Explanation: With no room to learn, the switch treats such frames as unknown unicasts and floods them within the local VLAN, so the attacker sees traffic meant for others. Port security is what limits the addresses a port may learn.

12. In 802.1X port-based authentication, which role does the Cisco switch play? [MCQ]
A. Supplicant
B. Authenticator
C. Authentication server
D. Relay agent
Answer: B
Explanation: The client device is the supplicant, the switch is the authenticator (it passes EAP messages along and opens the port only after success), and a RADIUS server is the authentication server.

13. Three switches are linked together with no routers and no extra VLANs. Compared with a single switch, what happens to the broadcast domain? [MCQ]
A. There are now three broadcast domains
B. It is still one broadcast domain, but it now reaches more devices
C. It shrinks, because broadcasts are split between the switches
D. Broadcast domains disappear; only collision domains remain
Answer: B
Explanation: Switches forward broadcasts out every port, so linking them makes one bigger broadcast domain. Each switch port is its own collision domain. Only a router (or VLANs plus routing) splits broadcast domains.

14. A flat office LAN has 300 hosts, and every broadcast reaches all of them. What reduces the number of hosts that receive each broadcast? [MCQ]
A. Buy switches with more ports so fewer switches are needed
B. Split the LAN into smaller subnets or VLANs and route between them
C. Add more switches so each one has fewer hosts
D. Turn on PortFast on every access port
Answer: B
Explanation: Routers do not forward broadcasts, so segmenting the LAN into smaller networks joined by routing makes each broadcast domain smaller. Adding or swapping switches leaves it as one domain.

15. SW1 has just booted and its MAC address table is empty. PC-A, on SW1 port Fa0/1, sends a unicast frame to PC-C, which is attached to SW2. SW1 connects to SW2 through Fa0/24. What does SW1 do with the frame? [MCQ]
A. Drops it, because the destination MAC is unknown
B. Sends it only out Fa0/24 toward SW2
C. Floods it out every port except Fa0/1
D. Floods it out every port except Fa0/1 and Fa0/24
Answer: C
Explanation: SW1 learns PC-A's MAC on Fa0/1, but it has no entry for PC-C, so it floods the frame out every port in the VLAN except the one it arrived on, including the link to SW2.

16. Which two switch features help relieve network congestion? (Choose two.) [Multi]
A. Large frame buffers
B. Low port density
C. Fast internal switching
D. Half-duplex operation on every port
E. Store-and-forward switching for every frame
Answer: A, C
Explanation: Big buffers hold frames instead of dropping them during bursts, and fast internal switching moves frames through the switch quickly. Fast port speeds and high port density also help.

17. You need first-hop redundancy that also spreads the hosts' traffic across both gateway routers at the same time. Which protocol fits? [MCQ]
A. HSRP
B. VRRP
C. GLBP
D. IRDP
Answer: C
Explanation: GLBP is Cisco's FHRP that gives redundancy and load balancing at once: several routers answer for one virtual IP. HSRP and VRRP have only one router forwarding at a time.

18. Match each first-hop redundancy protocol to its description. [Match]
HSRP -> Cisco proprietary; one active router forwards while a standby router waits
VRRP -> Open standard; a master router forwards and one or more backups wait
GLBP -> Cisco proprietary; redundancy plus load balancing across routers
IRDP -> Legacy method that lets IPv4 hosts discover gateway routers themselves

19. Port security with sticky learning has recorded the MAC addresses on several switch ports. What keeps those addresses after the switch reloads? [MCQ]
A. Nothing more; sticky addresses go to NVRAM automatically
B. Copying the running configuration to the startup configuration
C. Changing the violation mode to restrict
D. Bouncing each interface with shutdown and no shutdown
Answer: B
Explanation: Sticky addresses are written into the running configuration, which lives in RAM. Save it (copy running-config startup-config) or they are gone after a reload.

20. A small café installs a wireless router behind the DSL modem from its phone company. How does the router's Internet-facing (WAN) port normally get its address? [MCQ]
A. It is set as a DHCP client and gets an address from the provider
B. It is set as a DHCP server for the modem
C. It is given a private static address by hand
D. It needs no address, because the modem does all the routing
Answer: A
Explanation: Home and small-office routers usually set the WAN port as a DHCP client, so the ISP hands it a public address, while the router itself is the DHCP server for the inside LAN.

21. Match each DHCPv4 message to its purpose. [Match]
DHCPDISCOVER -> The client's broadcast looking for any DHCP server
DHCPOFFER -> A server proposes an address lease to the client
DHCPREQUEST -> The client says which server's offer it accepts
DHCPACK -> The server confirms and finalizes the lease
DHCPNAK -> The server refuses the request, so the client starts over

22. Match each spanning tree variant to its description. [Match]
STP (802.1D) -> The original standard: one spanning tree for all VLANs
PVST+ -> Cisco: a separate 802.1D tree for each VLAN
RSTP (802.1w) -> Standard that converges much faster than 802.1D
Rapid PVST+ -> Cisco: a separate 802.1w tree for each VLAN
MSTP (802.1s) -> Standard that maps many VLANs onto a few spanning tree instances

23. Two switches in VLAN 1 are both left at the default bridge priority. Which one becomes the root bridge? [MCQ]
A. The one with the lower MAC address
B. The one with the higher MAC address
C. The one with more active ports
D. The one that booted first
Answer: A
Explanation: The root bridge has the lowest bridge ID. When the priorities tie, the lower MAC address decides.

24. What is the main benefit of PVST+ over a single common spanning tree? [MCQ]
A. It uses less CPU and memory on every switch
B. Each VLAN can have its own root bridge, so traffic can be shared across redundant links
C. It picks the best root bridge automatically
D. It stops switches from sending BPDUs
Answer: B
Explanation: With a tree per VLAN, you can make one switch root for some VLANs and another for the rest, so links that one tree blocks carry other VLANs' traffic. It costs more CPU, not less, and the roots are chosen by you.

25. show ip interface brief lists G0/1 with Status: administratively down and Protocol: down. What is the most likely cause? [MCQ]
A. The cable is unplugged
B. The interface was never enabled with no shutdown
C. There is an encapsulation mismatch with the neighbor
D. The IP address duplicates another device's
Answer: B
Explanation: Administratively down means the interface is shut down in the configuration. Router interfaces start that way, so it needs no shutdown.

26. On a Layer 2 switch, what does the global command interface vlan 99 do? [MCQ]
A. Creates VLAN 99 and moves every port into it
B. Enters configuration mode for the switch virtual interface (SVI) of VLAN 99
C. Gives VLAN 99 an IPv4 address
D. Turns the current port into a trunk for VLAN 99
Answer: B
Explanation: It opens the SVI for VLAN 99. The address comes next, with ip address, and the SVI needs no shutdown.

27. Why would you give a Layer 2 access switch an IP address? [MCQ]
A. So it can route between VLANs
B. So it can be managed remotely, for example over SSH
C. So it can be the hosts' default gateway
D. Because a switch needs an IP address to forward frames
Answer: B
Explanation: A Layer 2 switch forwards frames by MAC address. The IP address on its SVI is only there so you can reach the switch itself for management.

28. Which of these commands is a valid IPv6 default static route? [MCQ]
A. ipv6 route ::/0 2001:db8:acad:9::1
B. ipv6 route ::/128 2001:db8:acad:9::1
C. ipv6 route 0.0.0.0/0 2001:db8:acad:9::1
D. ipv6 route ::/0 fe80::9
Answer: A
Explanation: ::/0 is the default prefix. D would need an exit interface too, because a link-local next hop is only valid together with one (ipv6 route ::/0 g0/0 fe80::9).

29. R3's routing table: C 172.16.0.0/30 is directly connected, Serial0/0/0; C 172.16.0.4/30 is directly connected, Serial0/0/1; C 192.168.5.0/26 is directly connected, GigabitEthernet0/0; S 192.168.5.64/26 [1/0] via 172.16.0.6. There is no gateway of last resort. What does R3 do with a packet for 192.168.5.70? [MCQ]
A. Sends it out GigabitEthernet0/0
B. Sends it out Serial0/0/0
C. Sends it out Serial0/0/1
D. Drops it
Answer: C
Explanation: .70 is in 192.168.5.64/26 (.64 to .127), a static route via 172.16.0.6. A second lookup finds 172.16.0.6 in 172.16.0.4/30, which is connected on Serial0/0/1.

30. R1 learns its default route from the ISP through OSPF and should use a second link only as a backup. The admin added ip route 0.0.0.0 0.0.0.0 Serial0/0/1 100, and now traffic uses the backup link even while OSPF is up. What fixes it? [MCQ]
A. Change the administrative distance to 1
B. Change the administrative distance to something above 110, such as 120
C. Replace the exit interface with a next-hop address
D. Change the destination to the ISP's network address
Answer: B
Explanation: OSPF's administrative distance is 110. A static route with AD 100 beats it, so it is always used. A floating static route must have a higher AD than the route it backs up.

31. A new static route was added, but a traceroute to the new network takes an unexpected path and ends unreachable. What should be checked first? [MCQ]
A. Whether a floating static route should be added
B. Whether the static route's exit interface or next hop is correct
C. Whether the router's hostname matches its neighbors
D. Whether CDP is enabled
Answer: B
Explanation: A wrong path right after a new static route points at that route: check that its exit interface or next-hop address actually leads toward the destination.

32. A packet for PC1 arrives at R1 on Serial0/0/0. PC1 is on the LAN connected to R1's GigabitEthernet0/1. Which two things does R1 do? (Choose two.) [Multi]
A. Removes the serial link's frame and builds a new Ethernet frame
B. Keeps the original frame and changes only the destination IP
C. Forwards the packet out GigabitEthernet0/1
D. Sends the packet back out Serial0/0/0
E. Floods the packet out all its interfaces
Answer: A, C
Explanation: A router strips the incoming Layer 2 frame, looks up the destination IP, and re-encapsulates the packet in the frame type of the exit interface, Ethernet out G0/1 here.

33. Right after an admin types ipv6 address 2001:db8:cafe:7::1/64 on an active interface, show ipv6 route lists L 2001:DB8:CAFE:7::1/128. Where did that /128 route come from? [MCQ]
A. It was learned from a neighbor router
B. An administrator typed it as a static route
C. The router added it automatically as the local route for the interface's own address
D. It is the router's default route
Answer: C
Explanation: Configuring an address on an up interface adds two routes: C for the connected /64 network and L, a /128 host route for the router's own address.

34. You will bundle G0/1 and G0/2 into an LACP EtherChannel. Which command begins the configuration? [MCQ]
A. interface port-channel 1
B. interface range gigabitethernet 0/1 - 2
C. channel-group 1 mode active
D. channel-protocol pagp
Answer: B
Explanation: First select the member ports together with interface range. Then channel-group 1 mode active (LACP) creates port-channel 1 from them.

35. show etherchannel summary shows the line: 1 Po1(SU) LACP Fa0/1(P) Fa0/2(P). What does it tell you? [MCQ]
A. The bundle is down, because no protocol is shown
B. The bundle is a Layer 2 port channel in use, and both ports are bundled in it
C. Only one port is active and the other is on standby
D. The ports are suspended because their settings do not match
Answer: B
Explanation: S means Layer 2, U means in use, and P means the port is bundled in the port channel.

36. SW1 and SW2 are joined by an 802.1Q trunk. SW1's end uses native VLAN 1 and SW2's end uses native VLAN 99, and both switches keep logging a native VLAN mismatch. What fixes it? [MCQ]
A. Set the same native VLAN on both ends of the trunk
B. Enable PortFast on both trunk ports
C. Change both ends to access mode
D. Remove VLAN 1 from the allowed VLAN list
Answer: A
Explanation: Untagged frames are put in each end's native VLAN, so a mismatch leaks traffic between VLANs. Set switchport trunk native vlan to the same VLAN on both ends.

37. On an 802.1Q trunk, which kind of traffic belongs to the native VLAN? [MCQ]
A. Only management traffic
B. Untagged traffic
C. Voice traffic
D. Traffic tagged with VLAN 1
Answer: B
Explanation: A trunk tags frames from every VLAN except the native one. Untagged frames that arrive on a trunk are placed in the native VLAN.

38. PC-A and PC-B are both in VLAN 30 on different switches. On the trunk between the switches, show interfaces trunk lists Vlans allowed on trunk: 10,20,99. Why can the PCs not reach each other? [MCQ]
A. The native VLAN must be VLAN 30
B. VLAN 30 is not allowed on the trunk
C. The trunk was set with switchport nonegotiate
D. Hosts in the same VLAN need a router between them
Answer: B
Explanation: VLAN 30 frames are not carried across the trunk. Add it with switchport trunk allowed vlan add 30.

39. Match each DTP-related switchport setting to how it behaves. [Match]
switchport mode trunk -> Always trunks, and sends DTP frames to the neighbor
switchport mode dynamic desirable -> Actively asks the neighbor to form a trunk
switchport mode dynamic auto -> Becomes a trunk only if the neighbor asks for one
switchport nonegotiate -> Stops sending DTP, so trunking is set by hand on both ends

40. A VLAN set aside for the traffic used to manage switches, such as SSH, SNMP and syslog, is called a: [MCQ]
A. Native VLAN
B. Management VLAN
C. Voice VLAN
D. Default VLAN
Answer: B
Explanation: The management VLAN carries the traffic for reaching and managing network devices. Making it a VLAN other than VLAN 1 is best practice.

41. R1 has a DHCPv6 pool with an address prefix, and the pool is applied to G0/0 with ipv6 dhcp server POOL1, but hosts on that LAN keep using SLAAC and never ask the server for an address. What is missing on G0/0? [MCQ]
A. ipv6 unicast-routing
B. ipv6 nd managed-config-flag
C. ipv6 nd other-config-flag
D. ipv6 address autoconfig
Answer: B
Explanation: Hosts follow the flags in the router's RAs. Stateful DHCPv6 needs the M flag set, which ipv6 nd managed-config-flag does on the interface. The O flag (other-config-flag) is for stateless DHCPv6.

42. When a router's RAs have the M (Managed) flag set to 1, what are clients told to do? [MCQ]
A. Build their own address with SLAAC and use no DHCPv6
B. Use SLAAC for the address and DHCPv6 only for DNS and other options
C. Get their addresses and other settings from a stateful DHCPv6 server
D. Ignore the RA completely
Answer: C
Explanation: M=1 means stateful DHCPv6: the server hands out the address and the other settings. The default gateway still comes from the RA's source link-local address.

43. Which command shows the EtherChannel details (channel group, mode, port state) for one member port, Fa0/11? [MCQ]
A. show etherchannel summary
B. show interfaces fastethernet 0/11 etherchannel
C. show interfaces port-channel 1
D. show running-config interface port-channel 1
Answer: B
Explanation: show interfaces <port> etherchannel reports on that one member port. show etherchannel summary is a one-line-per-group overview.

44. On S1, interface Fa0/5 is still at its default dynamic mode. Typing switchport port-security returns Command rejected: FastEthernet0/5 is a dynamic port. What must be done first? [MCQ]
A. Set the port to switchport mode access
B. Give the port an IP address
C. Enable the port with no shutdown
D. Set the port to switchport mode trunk
Answer: A
Explanation: Port security cannot be turned on for a port in dynamic (DTP) mode. Make it a static access port first.

45. With Dynamic ARP Inspection turned on, which ports are normally set as trusted with ip arp inspection trust? [MCQ]
A. Access ports that connect to end users
B. Uplink ports to other switches and routers
C. Every port in the VLAN
D. Ports where DHCP snooping is turned off
Answer: B
Explanation: DAI checks ARP packets on untrusted ports, which are the user-facing access ports. Uplinks to other switches and routers are trusted so their ARP traffic is not checked twice.

46. An admin enters ip arp inspection validate src-mac, then ip arp inspection validate dst-mac, then ip arp inspection validate ip, as three separate commands. What does DAI end up checking? [MCQ]
A. Source MAC, destination MAC and IP addresses
B. Only the IP addresses, because each command replaces the one before it
C. Only the source MAC, because the first command wins
D. Nothing, because the commands conflict
Answer: B
Explanation: Each ip arp inspection validate command overwrites the last one. To check all three, list them in one command: ip arp inspection validate src-mac dst-mac ip.

47. Which switch feature stops ARP spoofing and ARP poisoning attacks? [MCQ]
A. Port security
B. DHCP snooping on its own
C. Dynamic ARP Inspection
D. BPDU Guard
Answer: C
Explanation: DAI checks ARP packets against the DHCP snooping binding table and drops replies whose IP and MAC addresses do not match a known binding.

48. An admin hides the SSID (turns off SSID broadcast) and changes it from the factory default. What is the practical effect? [MCQ]
A. Clients must enter the SSID by hand to join
B. The AP's MAC address is hidden from attackers
C. The wireless traffic becomes encrypted
D. Throughput rises because beacons stop
Answer: A
Explanation: Without the broadcast, clients have to be told the SSID. It is weak protection, since the name still shows up in probe traffic, so it is no substitute for WPA2 or WPA3.

49. Which two statements describe Cisco Express Forwarding (CEF)? (Choose two.) [Multi]
A. It forwards using a FIB and an adjacency table that are built ahead of time
B. Every packet is sent to the CPU to be switched (process switching)
C. It is the fastest and preferred forwarding method on Cisco routers
D. Only a flow's first packet goes through the CPU, and later packets use a cache (fast switching)
E. It works only on Layer 2 switches
Answer: A, C
Explanation: CEF precomputes the Forwarding Information Base and the adjacency table from the routing and ARP tables, so packets are forwarded without CPU lookups. B is process switching and D is fast switching.

50. A university moves its Wi-Fi to WPA2-Enterprise so every student signs in with their own account. Which server does this need? [MCQ]
A. DHCP
B. RADIUS
C. DNS
D. NTP
Answer: B
Explanation: Enterprise mode authenticates each user through 802.1X, with a RADIUS server checking the credentials.

51. A WLC pushes a new firmware image to all of its APs at once. What is the main drawback? [MCQ]
A. The APs permanently forget their channel settings
B. Users cannot use the WLAN while the APs upgrade and reboot
C. Every user must re-enter their password afterward
D. Older 802.11 clients are blocked for good
Answer: B
Explanation: Upgrading every AP together takes the whole WLAN down until they come back, so schedule it for a maintenance window.

52. After creating a new WLAN on a WLC, a tester cannot see its SSID from a phone. What is a likely cause? [MCQ]
A. The WLAN's status was never set to Enabled
B. The RADIUS server is offline
C. The phone does not support WPA2
D. The DHCP scope is full
Answer: A
Explanation: A new WLAN on a WLC must be enabled before the APs advertise its SSID. A RADIUS or DHCP fault shows up later, when a client tries to join.

53. Which practice best prevents VLAN hopping attacks? [MCQ]
A. Turn off DTP on trunk ports and set every user port to static access mode
B. Use VLAN 1 as the native VLAN
C. Disable STP on access ports
D. Leave every port in dynamic auto
Answer: A
Explanation: VLAN hopping needs a port that will negotiate a trunk or a native VLAN that users share. Also shut unused ports and make the native VLAN an unused VLAN other than 1.

54. Hosts on R2's G0/1 LAN must get addresses from a DHCPv4 server on another subnet, at 10.9.9.10. G0/1 has its IP address and is up, but the hosts get nothing. Which command is missing on G0/1? [MCQ]
A. ip dhcp pool LAN
B. ip helper-address 10.9.9.10
C. ip address dhcp
D. ip dhcp relay 10.9.9.10
Answer: B
Explanation: Routers do not forward broadcasts. ip helper-address on the LAN interface makes R2 a relay agent that forwards the DHCP broadcasts to the server as unicasts.

55. In ip route 172.20.0.0 255.255.0.0 10.0.0.2 130, what does the 130 set? [MCQ]
A. The metric
B. The maximum hop count
C. The administrative distance, making it a floating static route
D. The exit interface number
Answer: C
Explanation: A number after the next hop is the route's administrative distance. Set higher than the main route's, the static route stays out of the table until that route fails.

56. Which three values make up a switch's bridge ID? (Choose three.) [Multi]
A. Bridge priority
B. Extended system ID (the VLAN number)
C. Root path cost
D. MAC address
E. Port priority
F. Management IP address
Answer: A, B, D
Explanation: The bridge ID is the bridge priority plus the extended system ID, which together make the priority value, followed by the switch's MAC address.
`;
