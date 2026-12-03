/* CCNA 2 SRWE final exam pack, part B (45-88). Data for notebook-starter.js;
   see notebook-starter-srwe2-d.js for what the four parts are. */
const NB_STARTER_SRWE2_B = `
45. Which two factory-default settings on a wireless router weaken network security? (Choose two.) [Multi]
A. The SSID is broadcast
B. MAC address filtering is on
C. WEP encryption is on
D. The channel is picked automatically
E. The administrator password is a well-known default
Answer: A, E
Explanation: A broadcast SSID announces the network to anyone nearby, and default admin passwords are published online. Change the password and, if wanted, hide or rename the SSID.

46. What are the SNMP log messages called that network devices send to the SNMP server on their own initiative? [MCQ]
A. traps
B. acknowledgments
C. auditing
D. warnings
Answer: A
Explanation: A trap is an unsolicited alert from an SNMP agent to the manager, sent when an event happens instead of waiting to be polled.

47. On a Cisco 3500 series WLC, which tab is used to create the new VLAN interface that a new WLAN will use? [MCQ]
A. WIRELESS
B. MANAGEMENT
C. CONTROLLER
D. WLANs
Answer: C
Explanation: Interfaces, including the dynamic VLAN interfaces that WLANs map to, are made under CONTROLLER > Interfaces. The WLAN itself is then created on the WLANs tab.

48. Why would an administrator change the default DHCP IPv4 address range on an AP or wireless router? [MCQ]
A. So that only authenticated users can join the WLAN
B. To watch how the wireless network is performing
C. So outsiders cannot count on a well-known address range to intercept data or get in
D. To cut interference from devices such as microwave ovens
Answer: C
Explanation: Default address ranges and management addresses are public knowledge. Changing them removes one easy guess for an attacker.

49. With split MAC (CAPWAP), which two functions does the WLC perform? (Choose two.) [Multi]
A. Packet acknowledgments and retransmissions
B. Frame queuing and packet prioritization
C. Beacons and probe responses
D. Frame translation to other protocols
E. Association and re-association of roaming clients
Answer: D, E
Explanation: The AP keeps the time-critical radio jobs (beacons, probe responses, acknowledgments, retransmissions, queuing). The WLC takes management tasks such as authentication, association and re-association, and frame translation.

50. On which switch ports should BPDU guard be enabled to make STP more stable? [MCQ]
A. Every port that has PortFast enabled
B. Only ports elected as designated ports
C. Only ports that connect to another switch
D. Every trunk port that is not a root port
Answer: A
Explanation: PortFast ports face end devices and should never hear a BPDU. BPDU guard err-disables such a port the moment one arrives, so nobody can plug a switch in there.

51. Which network attack does BPDU guard help prevent? [MCQ]
A. Rogue switches
B. CAM table overflow
C. MAC address spoofing
D. Rogue DHCP servers
Answer: A
Explanation: A rogue switch sends BPDUs, possibly to become root bridge. BPDU guard shuts the edge port when that happens.

52. Why does Dynamic ARP Inspection need DHCP snooping? [MCQ]
A. It copies the trusted and untrusted port settings from DHCP snooping
B. It checks the default gateway's IP against the MAC address table
C. It sends ARP requests to the DHCP server to be checked
D. It checks ARP packets against DHCP snooping's MAC-to-IP binding database
Answer: D
Explanation: DHCP snooping records which MAC address was given which IP on which port. DAI drops ARP packets whose MAC and IP pair does not match a binding.

53. R1 uses OSPF to reach the ISP over one link and should use a second link only as a backup. With ip route 0.0.0.0 0.0.0.0 S0/0/1 100 configured, traffic uses the backup link even while OSPF is up. What change fixes the static route? [MCQ]
A. Raise the AD to 120
B. Add the backup link's neighbor address as the next hop
C. Change the destination to the backup link's network
D. Lower the AD to 1
Answer: A
Explanation: OSPF's AD is 110. A static route with AD 100 wins, so it is used all the time. Above 110, such as 120, it only takes over when OSPF's route is gone.

54. R1's routing table includes: D 2001:DB8:ACAD:A::/64 [90/2172416] via FE80::2, Serial0/0/0; D 2001:DB8:ACAD:E::/64 [90/2684416] via FE80::3, Serial0/0/1; D 2001:DB8:ACAD:F::/64 [90/3196416] via FE80::3, Serial0/0/1. What metric is used to forward a packet to 2001:DB8:ACAD:E:240:BFF:FED4:9DD2? [MCQ]
A. 90
B. 64
C. 2172416
D. 2684416
E. 3196416
Answer: D
Explanation: The address's first 64 bits are 2001:DB8:ACAD:E, so it matches 2001:DB8:ACAD:E::/64. In [90/2684416], 90 is the AD and 2684416 is the metric.

55. A new Cisco switch must be managed remotely. Which three things have to be configured on it? (Choose three.) [Multi]
A. IP address
B. VTP domain
C. vty lines
D. default VLAN
E. default gateway
F. loopback address
Answer: A, C, E
Explanation: The switch needs an IP address (on an SVI) to be reached, a default gateway to answer from other networks, and vty lines set up for SSH or Telnet.

56. R1's LAN interface has ipv6 nd other-config-flag and ipv6 dhcp server LAN1, and pool LAN1 holds dns-server 2001:db8:8::8 and domain-name example.com. Which line lets R1 answer stateless DHCPv6 requests? [MCQ]
A. ipv6 nd other-config-flag
B. domain-name example.com
C. ipv6 dhcp server LAN1
D. ipv6 unicast-routing
E. dns-server 2001:db8:8::8
Answer: A
Explanation: The O flag set by ipv6 nd other-config-flag tells hosts to build their address with SLAAC and ask a DHCPv6 server only for the other settings, which is stateless DHCPv6.

57. A Layer 3 switch routes for three VLANs and connects to a router for Internet access on Gi1/1. Which two pieces of configuration belong on the switch? (Choose two.) [Multi]
A. interface gigabitethernet1/1, then switchport mode trunk
B. interface gigabitethernet1/1, then no switchport, then ip address 10.0.0.2 255.255.255.252
C. interface vlan 1, then ip address 10.0.0.2 255.255.255.0, then no shutdown
D. ip routing
E. interface fastethernet0/4, then switchport mode trunk
Answer: B, D
Explanation: ip routing turns on routing in the switch, and no switchport makes Gi1/1 a routed port that can take the address on the point-to-point link to the router. The VLANs are routed by their own SVIs.

58. To fix a slow WLAN, a technician splits the traffic between the two bands. Which two settings does that involve? (Choose two.) [Multi]
A. Use the 5 GHz band for streaming media and time-sensitive traffic
B. Give one network WPA Personal TKIP/AES and the other WPA2 Personal AES
C. Use the 2.4 GHz band for basic Internet traffic that is not time-sensitive
D. Use WPA Personal TKIP/AES on both networks
E. Use one shared SSID for both networks
Answer: A, C
Explanation: Splitting the traffic means two SSIDs on two bands: the less crowded 5 GHz band for video and voice, 2.4 GHz for ordinary browsing.

59. A company has just moved to a new ISP, and the ISP has tested its side of the connection, but employees still cannot reach the Internet. What should be checked? [MCQ]
A. Whether the static route to the server is in the routing table
B. The floating static route's configuration, adjusting its AD
C. That the old default route has been removed from the company's edge routers
D. Whether a floating static route to that network is needed
Answer: C
Explanation: A leftover default route to the old provider can still be chosen over the new one, sending traffic to a gateway that no longer serves the company.

60. Which information does a switch use to fill its MAC address table? [MCQ]
A. The destination MAC address and the incoming port
B. The destination MAC address and the outgoing port
C. The source and destination MAC addresses and the incoming port
D. The source and destination MAC addresses and the outgoing port
E. The source MAC address and the incoming port
F. The source MAC address and the outgoing port
Answer: E
Explanation: A switch learns from the source MAC of each frame it receives and the port it came in on. Destination addresses are only used to look up where to send.

61. On switch S1, interfaces Fa0/1 and Fa0/2 both show channel-group 1 mode desirable in the running configuration. Which protocol groups these ports into one logical link? [MCQ]
A. PAgP
B. DTP
C. LACP
D. STP
Answer: A
Explanation: desirable and auto are PAgP modes. LACP uses active and passive.

62. Which type of static route gets a higher administrative distance so it can back up a route learned by a dynamic routing protocol? [MCQ]
A. floating static route
B. default static route
C. summary static route
D. standard static route
Answer: A
Explanation: A floating static route stays out of the routing table while the better (lower AD) dynamic route exists and appears only when that route is lost.

63. What does a switch do with a frame whose unicast destination MAC address is already in its MAC address table? [MCQ]
A. Refreshes the entry's timer
B. Sends the frame out the port in that entry
C. Clears its whole MAC address table
D. Overwrites the old entry with the newer port
Answer: B
Explanation: A known unicast is forwarded only out the port the table lists for that MAC address. Timers are refreshed from source addresses, not destinations.

64. PC B (10.2.2.10/24) is on a LAN attached to R1, whose LAN interface is 10.2.2.254. R1's serial interface 10.3.3.1 links to R2's serial interface 10.3.3.2. Which command on R2 creates a static route to PC B's network? [MCQ]
A. R2(config)# ip route 10.2.2.10 255.255.255.0 10.3.3.1
B. R2(config)# ip route 10.2.2.0 255.255.255.0 10.2.2.254
C. R2(config)# ip route 10.2.2.0 255.255.255.0 10.3.3.1
D. R2(config)# ip route 10.3.3.0 255.255.255.0 10.2.2.254
Answer: C
Explanation: The syntax is ip route network mask next-hop. The destination is the network 10.2.2.0, and the next hop must be R1's address on the link R2 shares with it, 10.3.3.1.

65. Which technology lets data travel over redundant links between switches at the same time? [MCQ]
A. EtherChannel
B. DTP
C. STP
D. VTP
Answer: A
Explanation: EtherChannel bundles the links into one logical link, so STP does not block them and traffic is shared across all of them.

66. SW1 and SW2 are joined by Fa0/4 on each switch, a trunk carrying all VLANs. Host A (VLAN 10), host B (VLAN 20) and host C (VLAN 10) are on SW1; host D (VLAN 10), host E (VLAN 1), host F (VLAN 10) and host G (VLAN 20) are on SW2. Which three hosts receive host A's ARP requests? (Choose three.) [Multi]
A. host B
B. host C
C. host D
D. host E
E. host F
F. host G
Answer: B, C, E
Explanation: An ARP request is a broadcast, and broadcasts stay inside their VLAN, crossing the trunk only within it. So every other VLAN 10 host hears it: C, D and F.

67. SW1's Fa0/1 and SW2's Fa0/1 connect the switches and are both left as switchport mode dynamic auto. Hosts in the same VLAN on different switches cannot ping each other. What fixes it? [MCQ]
A. Move the hosts out of VLAN 1 into VLAN 10
B. Set either one of the two ports to dynamic desirable
C. Add a router to the topology
D. Remove the native VLAN from the trunk
E. Add switchport nonegotiate on SW2
Answer: B
Explanation: Two dynamic auto ports both wait to be asked, so no trunk forms. If one side is dynamic desirable (or trunk), it asks and the trunk comes up.

68. What does the shutdown command do on a switch port? [MCQ]
A. Turns on BPDU guard for the port
B. Disables an unused port
C. Turns on PortFast for the port
D. Disables DTP on a non-trunk port
Answer: B
Explanation: shutdown administratively disables the port so nothing can use it. Shutting down unused ports is a basic switch security practice.

69. Why would an attacker launch a MAC address table overflow attack? [MCQ]
A. To make the switch stop forwarding traffic
B. To stop real hosts from getting a MAC address
C. To see frames that are addressed to other hosts
D. To run their own code on the switch
Answer: C
Explanation: Once the table is full, the switch floods frames for unknown destinations out every port in the VLAN, so the attacker can capture other hosts' traffic.

70. In the AAA process, when does authorization happen? [MCQ]
A. Right after the user is successfully authenticated against an AAA data source
B. Right after accounting has produced its detailed reports
C. Right after the client sends its credentials to the central server
D. Right after deciding which resources the user may reach
Answer: A
Explanation: AAA runs authentication first. Once the user is known, authorization decides what they may do, and accounting records what they did.

71. Policy says every MAC address must be learned dynamically and written to both the MAC address table and the running configuration. Which kind of port security address does that? [MCQ]
A. auto secure MAC addresses
B. dynamic secure MAC addresses
C. static secure MAC addresses
D. sticky secure MAC addresses
Answer: D
Explanation: Sticky learning picks up addresses dynamically and adds them to the running configuration. Plain dynamic addresses live only in the address table.

72. Which three Wi-Fi standards operate in the 2.4 GHz band? (Choose three.) [Multi]
A. 802.11a
B. 802.11b
C. 802.11g
D. 802.11n
E. 802.11ac
Answer: B, C, D
Explanation: 802.11b and 802.11g are 2.4 GHz only, and 802.11n can use 2.4 GHz or 5 GHz. 802.11a and 802.11ac are 5 GHz only.

73. Which two pieces of information does the show spanning-tree command display? (Choose two.) [Multi]
A. The root bridge's BID
B. The role of each port in every VLAN
C. The state of native VLAN ports
D. How many broadcasts each root port received
E. The management VLAN interface's IP address
Answer: A, B
Explanation: show spanning-tree lists, for each VLAN, the root bridge's ID, this switch's ID, and every port's role, state and cost.

74. S1 links to S2 over Trunk1 and to S3 over Trunk2. S2 links to S4 over Trunk3, and S3 to S4 over Trunk4. S4 has the lowest bridge ID. Trunk1, Trunk3 and Trunk4 are Gigabit links (cost 4) and Trunk2 is a FastEthernet link (cost 19). After STP converges, which trunk carries no traffic? [MCQ]
A. Trunk1
B. Trunk2
C. Trunk3
D. Trunk4
Answer: B
Explanation: S4 is root. S1 reaches it through S2 at cost 8, cheaper than 19 + 4 through S3, so Trunk1 holds S1's root port. On Trunk2, S3 (cost 4 to root) is designated and S1's end blocks, so Trunk2 forwards nothing.

75. Which way of assigning an IPv6 prefix relies on the prefix carried in Router Advertisement messages? [MCQ]
A. EUI-64
B. SLAAC
C. static
D. stateful DHCPv6
Answer: B
Explanation: With SLAAC the host takes the prefix and prefix length from the RA and makes its own interface ID (EUI-64 or random) to complete the address.

76. Which two protocols provide server-based AAA authentication? (Choose two.) [Multi]
A. 802.1x
B. SSH
C. SNMP
D. TACACS+
E. RADIUS
Answer: D, E
Explanation: Server-based AAA keeps the user database on an external server reached with TACACS+ (Cisco) or RADIUS (open standard).

77. Why would an administrator turn off the SSID broadcast on a WLAN? [MCQ]
A. To keep outsiders who scan the area from seeing the SSID
B. To cut interference from devices such as microwave ovens
C. To stop unauthorized APs from being added to the network
D. To encrypt wireless traffic for privacy and integrity
Answer: A
Explanation: With SSID cloaking the AP leaves the name out of its beacons, so casual scanning does not show it. It is weak protection and does not encrypt anything.

78. Which mitigation stops rogue DHCP servers from giving clients false IP settings? [MCQ]
A. port security
B. DHCP snooping
C. disabling CDP on edge ports
D. port security on edge ports
Answer: B
Explanation: DHCP snooping lets server messages in only on trusted ports, such as the uplink toward the real server. Offers arriving on untrusted access ports are dropped.

79. Port security allows two MAC addresses per access port. Past that limit, frames from unknown sources must be dropped and a message sent to the syslog server, with the port staying up. Which violation mode does this? [MCQ]
A. shutdown
B. restrict
C. warning
D. protect
Answer: B
Explanation: Restrict drops the offending frames and logs, counts and alerts. Protect drops silently, and shutdown err-disables the port.

80. Which protocol makes a group of routers in which one is active and another is standby? [MCQ]
A. EtherChannel
B. VTP
C. HSRP
D. DTP
Answer: C
Explanation: HSRP, Cisco's FHRP, has one active router forwarding for the virtual gateway address while a standby router waits to take over.

81. Router RTA uses Fa0/0.20 with 192.168.20.33/27 for VLAN 20, and when the admin enters 192.168.20.62/27 on Fa0/0.30 for VLAN 30, IOS returns an overlap error. VLAN 20 users now cannot reach VLAN 30. What is the cause? [MCQ]
A. Fa0/0 has no address of its own to act as a gateway
B. Both VLANs were given the same subnet
C. Dot1q cannot be used with subinterfaces
D. The subinterfaces each need no shutdown
Answer: B
Explanation: 192.168.20.33/27 and 192.168.20.62/27 are both in 192.168.20.32/27 (.33 to .62). Each VLAN needs its own subnet.

82. Which three pairs of trunking modes form a working trunk between two Cisco switches? (Choose three.) [Multi]
A. dynamic auto - dynamic auto
B. access - trunk
C. dynamic desirable - trunk
D. access - dynamic auto
E. dynamic desirable - dynamic desirable
F. dynamic desirable - dynamic auto
Answer: C, E, F
Explanation: A trunk forms when at least one side asks for it (dynamic desirable) or is set to trunk, and the other side agrees. Two auto ports never ask, and an access port never trunks.

83. A technician sets up the router for a small company with several WLANs and wants no dynamic routing protocol. What should be done? [MCQ]
A. Make sure no edge router has a default route
B. Create static routes to every internal network and a default route to the Internet
C. Add extra static routes to the same places with an AD of 1
D. Check the default route's statistics for oversaturation
Answer: B
Explanation: In a small, stable network, static routes to the internal subnets plus one default route toward the ISP do the job without a routing protocol.

84. A large warehouse needs several access points running 802.11g in the 2.4 GHz band (North America). Which channel set keeps the APs from overlapping? [MCQ]
A. channels 1, 5, and 9
B. channels 1, 6, and 11
C. channels 1, 7, and 13
D. channels 2, 6, and 10
Answer: B
Explanation: Each 2.4 GHz channel is about 22 MHz wide with only 5 MHz between channel numbers, so 1, 6 and 11 are the only three of the 11 North American channels that do not overlap.

85. A small office's WLAN uses WPA2 PSK. What do users need to connect their laptops? [MCQ]
A. Their company username and password from Active Directory
B. A key that matches the key set on the AP
C. A personal passphrase of their own
D. A username and password stored on the AP
Answer: B
Explanation: Personal (PSK) mode uses one pre-shared key for everyone. Per-user credentials belong to WPA2-Enterprise with a RADIUS server.

86. In an RSTP network, S1 is root and has the lowest bridge ID, and S2's is lower than S3's. Port A is S3's port to S2, port B is S1's port to S2, port C is S2's port to S1, and port D is S3's port to S1. Which roles do ports A, B, C and D take? [MCQ]
A. alternate, designated, root, root
B. designated, alternate, root, root
C. alternate, root, designated, root
D. designated, root, alternate, root
Answer: A
Explanation: Root bridge ports are designated (B). S2 and S3 each use their direct link to S1 as root port (C, D). On the S2-S3 link S2's port is designated, so S3's port A is the alternate, discarding as a ready backup.

87. R1 learns 192.168.50.0/24 through RIP and also reaches it over Serial0/0/1. Which static route is a backup that is used only if the RIP route fails? [MCQ]
A. ip route 192.168.50.0 255.255.255.0 s0/0/1
B. ip route 192.168.50.0 255.255.255.0 s0/0/1 121
C. ip route 192.168.50.0 255.255.255.0 s0/0/1 111
D. ip route 192.168.50.0 255.255.255.0 s0/0/1 91
Answer: B
Explanation: RIP's AD is 120. A floating static route needs a higher one, such as 121; lower values would replace the RIP route straight away.

88. Which plan best defeats a DoS attack that overflows the MAC address table? [MCQ]
A. Turn off DTP
B. Turn off STP
C. Turn on port security
D. Move unused ports into an unused VLAN
Answer: C
Explanation: Port security caps how many MAC addresses each port can learn, so one port cannot fill the table.
`;
