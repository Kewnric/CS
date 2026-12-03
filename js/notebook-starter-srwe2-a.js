/* CCNA 2 SRWE final exam pack, part A (1-44). Data for notebook-starter.js;
   see notebook-starter-srwe2-d.js for what the four parts are. */
const NB_STARTER_SRWE2_A = `
1. R1's IPv6 routing table holds: C 2001:DB8:CAFE:1::/64 on GigabitEthernet0/0; C 2001:DB8:CAFE:2::/64 on GigabitEthernet0/1; C 2001:DB8:CAFE:3::/64 on Serial0/0/0; S ::/0 [1/0] via Serial0/0/0. What does R1 do with a packet for 2001:db8:cafe:5::1? [MCQ]
A. Sends it out GigabitEthernet0/0
B. Drops it
C. Sends it out GigabitEthernet0/1
D. Sends it out Serial0/0/0
Answer: D
Explanation: No listed network contains 2001:db8:cafe:5::1, so the packet takes the default route ::/0, which points out Serial0/0/0.

2. R1 reaches 10.10.0.0/16 through Branch2 using EIGRP (AD 90). A second link joins R1 (209.165.200.226) to Branch1 (209.165.200.225), which can also reach 10.10.0.0/16. Which floating static route makes Branch1 the backup if the Branch2 link fails? [MCQ]
A. ip route 10.10.0.0 255.255.0.0 Serial 0/0/0 100
B. ip route 10.10.0.0 255.255.0.0 209.165.200.226 100
C. ip route 10.10.0.0 255.255.0.0 209.165.200.225 100
D. ip route 10.10.0.0 255.255.0.0 209.165.200.225 50
Answer: C
Explanation: The next hop must be Branch1's address (.225), not R1's own (.226), and the AD must be above EIGRP's 90 so the route stays hidden until EIGRP loses its route. AD 50 would replace the EIGRP route right away.

3. R1 connects LAN 172.16.0.0/16 to the ISP through S0/0/0. The admin typed ip route 209.165.200.224 255.255.255.224 S0/0/0, and LAN users still cannot reach the Internet. How should the route be changed? [MCQ]
A. Append an administrative distance of 254
B. Make the destination network and mask 0.0.0.0 0.0.0.0
C. Use S0/0/1 as the exit interface
D. Add 209.165.200.226 as the next hop
Answer: B
Explanation: The route only covers the ISP's link subnet. Internet destinations need a default route, ip route 0.0.0.0 0.0.0.0 S0/0/0, which matches every address.

4. Which command is a correctly written IPv4 default static route? [MCQ]
A. ip route 0.0.0.0 255.255.255.0 S0/0/0
B. ip route 0.0.0.0 0.0.0.0 S0/0/0
C. ip route 0.0.0.0 255.255.255.255 S0/0/0
D. ip route 0.0.0.0 255.0.0.0 S0/0/0
Answer: B
Explanation: A default (quad-zero) route has both the network and the mask set to 0.0.0.0, so it matches any destination.

5. R1's Serial0/0/1 links to R2, whose link-local address on that link is fe80::2. R2's LAN is 2001:db8:12:10::/64. Which static route on R1 reaches that LAN? [MCQ]
A. ipv6 route 2001:db8:12:10::/64 S0/0/0
B. ipv6 route 2001:db8:12:10::/64 S0/0/1 fe80::2
C. ipv6 route 2001:db8:12:10::/64 S0/0/0 fe80::2
D. ipv6 route 2001:db8:12:10::/64 S0/0/1 2001:db8:12:10::1
Answer: B
Explanation: A link-local next hop is only meaningful on one link, so it must be paired with the exit interface (a fully specified route), here S0/0/1.

6. How can an attacker launch a VLAN hopping attack? [MCQ]
A. Connect a rogue switch and get a trunk formed with it
B. Send forged native VLAN information
C. Send packets with forged source IP addresses
D. Flood the switch with fake MAC addresses
Answer: A
Explanation: If a switch port negotiates a trunk (DTP) with a rogue switch, or with a host pretending to be one, the attacker receives every VLAN that trunk carries.

7. An analyst runs the macof tool against the backbone switches during a security test. Which LAN attack is being simulated? [MCQ]
A. VLAN hopping
B. DHCP spoofing
C. MAC address table overflow
D. VLAN double-tagging
Answer: C
Explanation: macof sends huge numbers of frames with random source MACs to fill the switch's MAC address (CAM) table.

8. A router acts as a DHCPv6 server, and its LAN interface uses ipv6 nd other-config-flag. show ipv6 dhcp pool reports Active clients: 0 even though hosts are getting the DNS server address. Why? [MCQ]
A. The pool does not define a default gateway
B. No client has contacted the server yet
C. The pool has no IPv6 address prefix defined
D. A stateless DHCPv6 server keeps no record (state) of its clients
Answer: D
Explanation: other-config-flag means stateless DHCPv6: hosts make their own addresses with SLAAC and only ask for extra options, so the server keeps no client records to count.

9. R1 and R2 form HSRP group 1 as the default gateway for Host1. After both routers reload, which entry should appear in Host1's ARP table for its gateway? [MCQ]
A. The group's virtual IP address with the group's virtual MAC address
B. The group's virtual IP address with R1's own MAC address
C. The group's virtual IP address with R2's own MAC address
D. R1's real IP address with R1's own MAC address
Answer: A
Explanation: Hosts use the virtual IP as their gateway, and the active router answers ARP with the group's virtual MAC, so a failover never changes what the host has cached.

10. Match each switch forwarding method to how it works. [Match]
Store-and-forward -> Receives the whole frame and checks the FCS before forwarding it
Fast-forward (cut-through) -> Starts forwarding as soon as it has read the destination MAC address
Fragment-free (cut-through) -> Reads the first 64 bytes before forwarding, to filter out collision fragments

11. How does a Layer 2 switch decide where to forward a frame? [MCQ]
A. It looks up the destination MAC address in its CAM table of MAC address and port mappings
B. It floods only broadcast frames; every other frame goes out one port
C. It forwards unicast frames whatever their destination MAC address
D. Cut-through forwarding guarantees that invalid frames are dropped
Answer: A
Explanation: The MAC address (CAM) table maps addresses to ports. Cut-through does not check the FCS, so it can forward bad frames, and unknown unicasts are flooded.

12. What is the result of connecting several Cisco LAN switches together? [MCQ]
A. One broadcast domain stretches across all the switches
B. Each switch is a single collision domain
C. Each switch has one broadcast domain and one collision domain
D. Collisions go up on the links between the switches
E. Unicast frames are forwarded whatever their destination MAC
Answer: A
Explanation: Switches pass broadcasts to each other, so together they form one larger broadcast domain. Every switch port is its own collision domain.

13. Match each link state to the interface and line protocol status it shows. [Match]
Layer 1 problem -> down/down
Layer 2 problem -> up/down
Disabled -> administratively down/down
Operational -> up/up

14. SW1 has just restarted and its MAC address table is empty. PCA, on SW1, sends a frame to PCC, which hangs off SW2. How does SW1 handle the frame? [MCQ]
A. It sends the frame only to SW2, and SW2 floods it out all of its own ports except the one it came in on
B. It floods the frame out all its ports except the link to SW2 and the port it came in on
C. It floods the frame out all its ports except the port it came in on
D. It drops the frame because the destination MAC address is unknown
Answer: C
Explanation: SW1 learns PCA's source MAC but has no entry for PCC, so the frame is an unknown unicast: flooded out every port except the ingress port, the link to SW2 included.

15. An admin runs erase startup-config and reloads a switch, but VLANs 10 and 100 are still there afterward. Why? [MCQ]
A. They live in vlan.dat in flash memory, and that file has to be deleted separately
B. VLANs can only be deleted while the switch is in VTP client mode
C. VLANs 10 and 100 are default VLANs that cannot be removed
D. They can only be removed with no vlan 10 and no vlan 100
Answer: A
Explanation: Normal-range VLANs (1-1005) are stored in flash:vlan.dat, not in the startup configuration. delete flash:vlan.dat, then reload, clears them.

16. Match each VLAN type to its description. [Match]
Native VLAN -> Carries untagged traffic on a trunk
Management VLAN -> Holds the IP address used to reach the switch with SSH, HTTP, Telnet or SNMP
Default VLAN -> Every switch port belongs to it after the first boot
Data VLAN -> Carries user-generated traffic

17. Two switches are joined by two separate EtherChannels, and STP is running. What is the result? [MCQ]
A. STP blocks one of the two port channels
B. Both port channels forward and share the load
C. A loop forms and causes a broadcast storm
D. Both port channels go down
Answer: A
Explanation: STP treats each EtherChannel as one logical link. Two of them between the same switches make a loop, so STP blocks one port channel.

18. Which option gives secure remote access to a network device? [MCQ]
A. Apply an ACL to the VTY lines
B. Turn on 802.1X
C. Use SSH
D. Use Telnet
Answer: C
Explanation: SSH encrypts the whole management session, including the login. Telnet sends everything in plain text.

19. Which wireless encryption method is the most secure? [MCQ]
A. WPA2 with AES
B. WPA2 with TKIP
C. WEP
D. WPA
Answer: A
Explanation: AES is the strongest of these. WEP is broken and TKIP is an older, weaker method.

20. A technician connects four PCs to a device's switch ports, sets an SSID and wireless authentication, tests both wired and wireless connectivity, and turns on its firewall before connecting it to the Internet. What kind of device is it? [MCQ]
A. firewall appliance
B. wireless router
C. switch
D. standalone wireless access point
Answer: B
Explanation: A wireless router combines a switch, an access point, a router and usually a firewall in one box.

21. Host A (10.1.1.10, MAC 00E0.FE00.000A) sends a packet to Host B (192.168.1.20) through router R1. R1's G0/0 on Host A's LAN has MAC 00E0.FE00.0011, and its G0/1 on Host B's LAN has MAC 00E0.FE00.0022. When the packet reaches Host B, what are its source addresses? [MCQ]
A. Source MAC: 00E0.FE00.0022 Source IP: 10.1.1.10
B. Source MAC: 00E0.FE00.000A Source IP: 10.1.1.10
C. Source MAC: 00E0.FE00.0011 Source IP: 10.1.1.10
D. Source MAC: 00E0.FE00.0022 Source IP: 10.1.1.1
E. Source MAC: 00E0.FE00.0022 Source IP: 192.168.1.1
Answer: A
Explanation: The router rebuilds the frame on each hop, so the source MAC becomes R1's G0/1 MAC. The IP addresses stay those of the original sender.

22. A switch receives a frame whose destination MAC address is FFFF.FFFF.FFFF. What does it do with the frame? [MCQ]
A. Forwards it out every port in the same VLAN except the port it arrived on
B. Sends it only to the port of the default gateway
C. Drops it, because broadcasts are blocked by default
D. Adds FFFF.FFFF.FFFF to its MAC address table
Answer: A
Explanation: FFFF.FFFF.FFFF is the broadcast address, so the switch floods the frame out all ports in that VLAN except the incoming one. Switches never learn destination addresses.

23. Router HQ has static routes to 10.10.0.0/16 and 10.20.0.0/16 and also ip route 0.0.0.0 0.0.0.0 serial 0/1/1, which leads to the Internet. What does that last command do? [MCQ]
A. Sends traffic arriving from the Internet to the LANs behind R1 or R2
B. Sends anything not for 10.10.0.0/16, 10.20.0.0/16 or a connected network to the Internet
C. Routes traffic between 10.10.0.0/16 and 10.20.0.0/16
D. Drops packets for networks missing from HQ's table
Answer: B
Explanation: It is a default static route (gateway of last resort): any destination without a more specific match goes out serial 0/1/1.

24. Which protocol or technology disables redundant paths to remove Layer 2 loops? [MCQ]
A. VTP
B. STP
C. EtherChannel
D. DTP
Answer: B
Explanation: Spanning Tree Protocol puts redundant ports into a blocking state so that only one active path exists between switches.

25. On Sw1 the admin configured interface vlan 99 with an IP address and no shutdown, but VLAN 99 does not appear in show vlan brief and the SVI stays down. Why is VLAN 99 missing? [MCQ]
A. VLAN 99 cannot serve as a management VLAN
B. A cable fault on VLAN 99
C. Only one management VLAN is allowed, and VLAN 1 already has that role
D. VLAN 99 was never created in the VLAN database
Answer: D
Explanation: Making an SVI does not create the VLAN. Add it with vlan 99 in global configuration (and give it an active port) so it shows up and the SVI can come up.

26. Which two VTP modes allow VLANs to be created, modified and deleted on the local switch? (Choose two.) [Multi]
A. client
B. master
C. distribution
D. slave
E. server
F. transparent
Answer: E, F
Explanation: Server and transparent switches can change VLANs locally. A server also advertises its changes to the domain; a transparent switch keeps them to itself. Clients cannot change VLANs.

27. Which three steps should be taken before moving a Cisco switch into a new VTP management domain? (Choose three.) [Multi]
A. Set the new VTP domain name on the switch
B. Clear the VTP counters so it can synchronize
C. Register the new switch's bridge ID on the VTP server
D. Pull the VLAN database down from the new domain's server
E. Set the right VTP mode and version
F. Reload the switch
Answer: A, E, F
Explanation: Set the new domain name and the correct VTP mode and version, and reload so the configuration revision is reset; a switch with a higher revision number could otherwise overwrite the domain's VLANs.

28. How are Rapid PVST+ link types decided on the switch interfaces? [MCQ]
A. They can only be set on access ports carrying a single VLAN
B. They are only known once PortFast is configured
C. The switch works them out automatically
D. They must always be set with interface commands
Answer: C
Explanation: Rapid PVST+ works out each port's link type (point-to-point, shared or edge) from its duplex and PortFast settings, though you can override it.

29. S1, S2 and S3 are 2960 switches in a triangle, all with the default priority and the same link speed. S1 has the lowest MAC address and S2 the next lowest. Links: S1 Fa0/1 to S2 Fa0/1, S1 Fa0/2 to S3 Fa0/1, S2 Fa0/2 to S3 Fa0/2. Which three ports are STP designated ports? (Choose three.) [Multi]
A. S1 Fa0/1
B. S1 Fa0/2
C. S2 Fa0/1
D. S2 Fa0/2
E. S3 Fa0/1
F. S3 Fa0/2
Answer: A, B, D
Explanation: S1 is root, and every port on the root bridge is designated. S2 Fa0/1 and S3 Fa0/1 are root ports. On the S2-S3 link S2 has the lower bridge ID, so S2 Fa0/2 is designated and S3 Fa0/2 is blocked.

30. How does static routing behave differently on a router that has Cisco Express Forwarding turned off? [MCQ]
A. Recursive lookups stop happening
B. Routes out Ethernet (multiaccess) interfaces should be fully specified, with exit interface and next hop
C. Routes that name only an exit interface are no longer needed
D. Routes out serial point-to-point interfaces must be fully specified
Answer: B
Explanation: Without CEF, a route that names only an Ethernet exit interface leaves the router unsure which device on that multiaccess link to send to, so give the next hop as well.

31. Compared with dynamic routes, which two advantages do static routes have? (Choose two.) [Multi]
A. Better network security
B. Faster convergence when the topology changes
C. Better discovery of neighboring networks
D. Less use of router resources
Answer: A, D
Explanation: Static routes send no updates, so nothing is advertised to listeners and no CPU or bandwidth is spent on a routing protocol. They do not adapt on their own when the topology changes.

32. Which routing table entry is a static route to a specific network that uses a next-hop address? [MCQ]
A. S 172.31.5.0/24 [1/0] via 172.31.1.2
B. S* 0.0.0.0/0 [1/0] via 172.31.1.2
C. S 172.31.5.0/24 is directly connected, Serial0/0/1
D. C 172.31.1.0/30 is directly connected, Serial0/0/1
Answer: A
Explanation: S marks a static route, and via 172.31.1.2 is its next hop. B is a default route, C names an exit interface, and the C code means a connected network.

33. What does the spanning-tree portfast command do on a switch? [MCQ]
A. Shuts down an unused port
B. Disables every trunk port
C. Turns on PortFast for that one interface
D. Checks the Ethernet source MAC against the sender MAC inside the ARP packet
Answer: C
Explanation: PortFast lets an access port skip the listening and learning states and forward at once. Use it only on ports facing end devices.

34. Which IPv6 prefix is used for link-local addresses? [MCQ]
A. FF01::/8
B. 2001::/3
C. FC00::/7
D. FE80::/10
Answer: D
Explanation: Link-local addresses come from FE80::/10. FF00::/8 is multicast and FC00::/7 is unique local.

35. Which two statements describe routed ports on a multilayer switch? (Choose two.) [Multi]
A. They usually link core and distribution layer switches
B. You must use interface vlan to put them in a VLAN
C. They can be split into subinterfaces like router ports
D. They are meant for point-to-multipoint links
E. They do not belong to any VLAN
Answer: A, E
Explanation: A routed port (no switchport) acts like a router interface: it belongs to no VLAN, has no subinterfaces, and is used for point-to-point links, typically between core and distribution switches.

36. Inter-VLAN routing across several switches has worked for months. When an inter-switch trunk fails and STP brings up a backup trunk, hosts in two VLANs can reach only some of their usual resources, and every other VLAN is fine. What is the most likely cause? [MCQ]
A. Protected edge port was turned off on the backup trunk
B. The backup trunk's allowed VLAN list is wrong
C. DTP failed on the backup link
D. Inter-VLAN routing broke along with the trunk
Answer: B
Explanation: Only two VLANs are affected, so the backup trunk most likely leaves them out of its allowed VLAN list. Compare the switchport trunk allowed vlan settings on both trunks.

37. Which command begins the process of bundling two physical interfaces into an EtherChannel group with LACP? [MCQ]
A. interface port-channel 2
B. channel-group 1 mode desirable
C. interface range GigabitEthernet 0/4 - 5
D. channel-group 2 mode auto
Answer: C
Explanation: First select the member ports together with interface range, then use channel-group <n> mode active or passive for LACP. Desirable and auto are PAgP modes.

38. What happens when a frame with a multicast destination MAC address enters a switch? [MCQ]
A. It is flooded out every port except the one it arrived on
B. It goes out the one port listed for that address
C. The destination MAC is added to the table against the ingress port
D. The old table entry is overwritten with the newer port
Answer: A
Explanation: Like a broadcast, a multicast frame (without features such as IGMP snooping) is flooded out every port in the VLAN except the one it came in on.

39. Right after a junior technician adds a static route on a LAN router, a traceroute to a device on the new network shows a wrong path and ends unreachable. What should be checked? [MCQ]
A. That no edge router has a default route
B. The floating static route's configuration, adjusting its AD
C. Whether a floating static route to that network is needed
D. The exit interface configured on the new static route
Answer: D
Explanation: A wrong path immediately after adding a static route points to that route: its exit interface (or next hop) is probably wrong.

40. Which three are PAgP channel establishment modes? (Choose three.) [Multi]
A. auto
B. default
C. passive
D. desirable
E. extended
F. on
Answer: A, D, F
Explanation: PAgP uses desirable (actively negotiates), auto (waits to be asked) and on (forms the channel with no negotiation). Active and passive are LACP's modes.

41. A static route's destination network no longer exists. How does the admin get the route out of the routing table? [MCQ]
A. Delete it with no ip route
B. Raise its administrative distance
C. Change its metric
D. Do nothing; it disappears by itself
Answer: A
Explanation: Static routes stay as long as their exit interface or next hop is usable, whether or not the far network still exists. Only no ip route removes them.

42. R1's GigabitEthernet0/0, on the LAN with the DHCP clients, has ip helper-address 10.10.10.8, and R1 has no DHCP pool. What does this show? [MCQ]
A. R1 is a DHCPv4 relay agent
B. R1 is a DHCPv4 server
C. R1 re-broadcasts the clients' requests on their behalf
D. R1 tells clients to contact 10.10.10.8 themselves
Answer: A
Explanation: ip helper-address makes the router a relay agent: it receives the clients' DHCP broadcasts and forwards them as unicasts to 10.10.10.8.

43. Match each step number to what a Cisco switch does at that point in its boot sequence. [Match]
Step 1 -> Runs the power-on self-test (POST)
Step 2 -> Loads the boot loader from ROM
Step 3 -> Initializes the CPU registers
Step 4 -> Initializes the flash file system
Step 5 -> Loads the IOS image
Step 6 -> Hands control of the switch to the IOS

44. PC1 sits on R1's Gi0/0 LAN, and the DHCPv4 server is reached through Gi0/1. ip helper-address with the server's address was entered under Gi0/1, and PC1 gets no IPv4 address. What is the problem? [MCQ]
A. The helper address is on the wrong interface
B. R1 has not been made a DHCPv4 server
C. The DHCP server has to be on the client's own LAN
D. Gi0/1 is missing ip address dhcp
Answer: A
Explanation: The helper address belongs on the interface that receives the clients' broadcasts, Gi0/0 here, the LAN that PC1 is on.
`;
