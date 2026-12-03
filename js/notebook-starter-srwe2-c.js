/* CCNA 2 SRWE final exam pack, part C (89-131). Data for notebook-starter.js;
   see notebook-starter-srwe2-d.js for what the four parts are. */
const NB_STARTER_SRWE2_C = `
89. A new WLAN using the latest 802.11 standards performs poorly when people stream video. The engineer adds a 5 GHz SSID and asks users to stream on it. Why can this help? [MCQ]
A. Moving to another SSID is a hassle, so fewer people will stream
B. The 5 GHz band has more channels and is less crowded than 2.4 GHz, which suits streaming
C. The 5 GHz band reaches farther, so it has no interference
D. Only users with the newest NICs can use 5 GHz, so usage drops
Answer: B
Explanation: 5 GHz offers many more non-overlapping channels and fewer competing devices. Its range is actually shorter than 2.4 GHz, not longer.

90. Which DHCPv4 message does a client send to accept an address a DHCP server has offered? [MCQ]
A. broadcast DHCPACK
B. broadcast DHCPREQUEST
C. unicast DHCPACK
D. unicast DHCPREQUEST
Answer: B
Explanation: The client broadcasts its DHCPREQUEST so the chosen server knows it was picked and any other offering servers know to withdraw their offers.

91. Two routers share a virtual gateway with a first hop redundancy protocol. Which destination MAC address does a workstation use when it sends frames to its default gateway? [MCQ]
A. The virtual router's MAC address
B. The standby router's own MAC address
C. Both routers' MAC addresses, taking turns
D. The forwarding router's own MAC address
Answer: A
Explanation: The workstation's gateway is the virtual IP, and ARP for it returns the virtual MAC, which whichever router is forwarding answers to.

92. After a host creates an IPv6 address with SLAAC or DHCPv6, how does it make sure no other device is using that address? [MCQ]
A. It pings the address with ICMPv6 echo requests; no reply means it is free
B. It sends an ICMPv6 neighbor solicitation for the address; no neighbor advertisement in reply means it is free
C. It looks for the address in its neighbor cache; if it is not cached, it is free
D. It sends an ARP broadcast; no reply means it is free
Answer: B
Explanation: This is Duplicate Address Detection (DAD). The host solicits its own new address, and if no neighbor advertisement answers, nobody else has it. IPv6 does not use ARP.

93. Match each DHCPv4 message type to its purpose. [Match]
DHCPDISCOVER -> Finds any DHCP server available on the network
DHCPOFFER -> Proposes a lease to the client
DHCPREQUEST -> Names the server and the offer the client is accepting
DHCPACK -> Completes the lease with the client

94. Which protocol adds security to remote connections? [MCQ]
A. FTP
B. HTTP
C. NetBEUI
D. POP
E. SSH
Answer: E
Explanation: SSH encrypts remote terminal sessions. FTP, HTTP and POP send data in clear text, and NetBEUI is an old LAN protocol.

95. On R1, subinterface GigabitEthernet0/0.10 is meant for VLAN 10 (PC1's VLAN) and carries ip address 192.168.10.1 255.255.255.0 and encapsulation dot1Q 5. GigabitEthernet0/0.20 for VLAN 20 is correct, and the switch link is a working trunk. PC2 in VLAN 20 cannot reach PC1. What is the likely cause? [MCQ]
A. Gi0/0 is not set up as a trunk port
B. The interface GigabitEthernet0/0.5 command was typed wrong
C. Gi0/0 itself has no IP address
D. The subinterfaces have no no shutdown command
E. The encapsulation dot1Q 5 command names the wrong VLAN
Answer: E
Explanation: The subinterface's encapsulation must name the VLAN it serves. With dot1Q 5 it handles VLAN 5 frames, so VLAN 10 has no gateway. It should be encapsulation dot1Q 10.

96. On a router subinterface the admin is typing encapsulation dot1q ? for inter-VLAN routing. What does the value that goes in place of the question mark identify? [MCQ]
A. The subinterface number
B. The VLAN number
C. The native VLAN number
D. The type of encapsulation
E. How many hosts may use the interface
Answer: B
Explanation: encapsulation dot1q sets 802.1Q trunking, and the number after it (for example 7) is the VLAN whose tagged frames this subinterface handles. The subinterface number is just a label.

97. Match each DHCPv4 message to the part it plays in getting an address. [Match]
DHCPDISCOVER -> The client starts by looking for a DHCP server
DHCPOFFER -> A server answers the client's first message with an address
DHCPREQUEST -> The client asks to take the address it was offered
DHCPACK -> The server confirms the address belongs to the client

98. Which attack aims at a DoS by keeping clients from getting a DHCP lease? [MCQ]
A. IP address spoofing
B. DHCP starvation
C. CAM table attack
D. DHCP spoofing
Answer: B
Explanation: DHCP starvation sends floods of DHCPDISCOVER messages with fake MACs until the server's pool is used up, so real clients get nothing.

99. R1's DHCPv4 pool has network 192.168.10.0 255.255.255.0, default-router 192.168.10.1 and dns-server 192.168.11.5, plus ip dhcp excluded-address 192.168.10.2 192.168.10.10. The gateway and DNS addresses are correct. What is wrong with the configuration? [MCQ]
A. The DNS server and the gateway must be in the same subnet
B. The gateway's address is not in the excluded address range
C. default-router and dns-server need subnet masks
D. The DNS server's address is not in the excluded address range
Answer: B
Explanation: The pool could hand 192.168.10.1, the router's own address, to a client. The exclusion should start at .1, for example ip dhcp excluded-address 192.168.10.1 192.168.10.10. The DNS server is on another subnet, so it never comes from this pool.

100. A new subnet is added on R1's G0/0. The DHCPv4 server is 10.2.0.250, on a LAN behind R2, and R1's G0/1 links to R2. Which two commands let hosts on the new subnet get addresses from that server? (Choose two.) [Multi]
A. R1(config-if)# ip helper-address 10.2.0.250
B. R1(config)# interface G0/1
C. R1(config)# interface G0/0
D. R2(config-if)# ip helper-address 10.2.0.250
E. R2(config)# interface G0/0
F. R1(config-if)# ip helper-address 10.1.0.254
Answer: A, C
Explanation: The relay goes on the router interface that faces the new hosts (R1 G0/0), pointing at the server's address, 10.2.0.250.

101. Which technology can load balance by source IP and destination IP address? [MCQ]
A. VTP
B. EtherChannel
C. DTP
D. STP
Answer: B
Explanation: EtherChannel spreads traffic over its member links using a hash of addresses, and source-to-destination IP is one of the methods (port-channel load-balance src-dst-ip).

102. Which protocol should be disabled to help defend against VLAN attacks? [MCQ]
A. CDP
B. ARP
C. STP
D. DTP
Answer: D
Explanation: An attacker can fake DTP messages to turn an access port into a trunk. Turning DTP off (switchport nonegotiate, or static modes) removes that.

103. Which technology needs switches to be in server mode or client mode? [MCQ]
A. EtherChannel
B. STP
C. VTP
D. DTP
Answer: C
Explanation: VTP servers create VLANs and advertise them, and clients take the VLAN database they are sent. Transparent switches keep their own.

104. What are two reasons to segment a network with a Layer 2 switch? (Choose two.) [Multi]
A. To have fewer collision domains
B. To give users more bandwidth
C. To have more broadcast domains
D. To get rid of virtual circuits
E. To keep traffic on one segment off the others
F. To keep ARP requests away from the rest of the network
Answer: B, E
Explanation: Each switch port is its own collision domain with full bandwidth, and unicast frames go only where they need to. A switch does not split broadcast domains, so broadcasts such as ARP still reach every port in the VLAN.

105. Which command lets a router start sending the messages hosts need to configure IPv6 addresses (Router Advertisements) without a DHCPv6 server? [MCQ]
A. A static route
B. ipv6 route ::/0
C. ipv6 unicast-routing
D. ip routing
Answer: C
Explanation: ipv6 unicast-routing makes the router an IPv6 router, so it starts sending RAs on its IPv6 interfaces, which hosts use for SLAAC.

106. With router-on-a-stick, how should the switch port that connects to the router be configured? [MCQ]
A. As a trunk that allows only untagged traffic
B. As an access port in VLAN 1
C. As an 802.1Q trunk port
D. As a trunk assigned to VLAN 1
Answer: C
Explanation: The single router link carries every VLAN, so the switch port must be an 802.1Q trunk. A trunk is not a member of one VLAN.

107. Which three techniques help defend against VLAN attacks? (Choose three.) [Multi]
A. Use private VLANs
B. Turn on BPDU guard
C. Set trunk ports to trunk mode by hand
D. Turn on IP Source Guard
E. Turn off DTP
F. Make the native VLAN an unused VLAN
Answer: C, E, F
Explanation: Hard-code trunks (switchport mode trunk), stop DTP negotiation, and give trunks a native VLAN no user port is in, which defeats both switch spoofing and double tagging.

108. Match each step of the DHCPv4 process to its message. [Match]
Step 1 -> DHCPDISCOVER
Step 2 -> DHCPOFFER
Step 3 -> DHCPREQUEST
Step 4 -> DHCPACK

109. When would a technician use the show interfaces command on a switch? [MCQ]
A. To see whether remote access is turned on
B. When packets from one directly attached host are being dropped
C. When an end device reaches local devices but not remote ones
D. To find the MAC address of the device attached to a port
Answer: B
Explanation: show interfaces shows errors and counters for each port (runts, giants, CRC errors, collisions, drops), which is where media and duplex problems on a host's link show up.

110. What weakness of securing device access with a local database is solved by AAA with central servers? [MCQ]
A. It cannot record who did what
B. User accounts must be set up on every device separately, which does not scale
C. It has no usernames, so brute force is easy
D. Passwords can only be stored in plain text
Answer: B
Explanation: A local database works on one device, but with many routers and switches every account must be repeated everywhere. A AAA server keeps one shared user database.

111. What does a DHCPv4 client do when several DHCP servers each send it a DHCPOFFER? [MCQ]
A. Sends a DHCPREQUEST naming the offer it accepts
B. Sends a DHCPNAK and starts over
C. Throws away all offers and sends another DHCPDISCOVER
D. Takes every offer and sends a DHCPACK
Answer: A
Explanation: The client picks one offer, usually the first, and broadcasts a DHCPREQUEST that names that server, so the others release the addresses they offered.

112. show port-security interface fa0/2 on switch SWC shows: Port Security: Enabled; Port Status: Secure-up; Violation Mode: Shutdown; Maximum MAC Addresses: 3; Total MAC Addresses: 1; Configured MAC Addresses: 1; Security Violation Count: 0. Which three conclusions can be drawn? (Choose three.) [Multi]
A. Three security violations have been detected on this port
B. The port is currently up
C. The port is configured as a trunk
D. A violation will shut the port down immediately
E. No device is connected to the port
F. The port is in access mode
Answer: B, D, F
Explanation: Secure-up means the port is up and secured. Shutdown mode err-disables it on a violation. Port security cannot be enabled on a dynamic port, so it was made a static access port. The count of 3 is the maximum allowed, and there have been 0 violations.

113. Which wireless authentication method depends on a RADIUS authentication server? [MCQ]
A. WEP
B. WPA Personal
C. WPA2 Personal
D. WPA2 Enterprise
Answer: D
Explanation: Enterprise mode authenticates each user through 802.1X against a RADIUS server. WEP and the Personal modes all use a shared key.

114. A user is caught sending double-tagged 802.1Q frames to a switch. What best prevents this attack? [MCQ]
A. Use an active data VLAN as each trunk's native VLAN
B. Keep user access ports in VLANs that are never a trunk's native VLAN
C. Turn on port security on trunk ports
D. Use the default VLAN as the native VLAN on trunks
Answer: B
Explanation: Double tagging only works when the attacker's access port is in the trunk's native VLAN, because the switch strips that outer tag. Keep users out of every native VLAN, ideally by making it an unused VLAN.

115. show etherchannel summary shows the line: 3 Po3(SD) LACP Fa0/1(D) Fa0/2(D). Which two conclusions can be drawn? (Choose two.) [Multi]
A. The EtherChannel is down
B. The port channel number is 3
C. It is a Layer 3 port channel
D. The bundle is fully working
E. It load balances by source port to destination port
Answer: A, B
Explanation: S means Layer 2 and D means down, for the channel and both member ports. Po3 is port channel 3. The summary does not show the load-balancing method.

116. Match each step number to what happens at that point when HSRP fails over. [Match]
Step 1 -> The forwarding (active) router fails
Step 2 -> The standby router stops receiving hello messages from the forwarding router
Step 3 -> The standby router becomes the forwarder, using the virtual router's IP and MAC addresses

117. On a Cisco 3504 WLC's Advanced > Summary page, which tab is used to give a particular WLAN a WPA2 policy? [MCQ]
A. WLANs
B. SECURITY
C. WIRELESS
D. MANAGEMENT
Answer: A
Explanation: Each WLAN's own settings, including its Layer 2 security (WPA2 policy), are edited from the WLANs tab.

118. Router HQ connects to the Internet through serial 0/1/1. Which command gives HQ an IPv6 default route, so packets for IPv6 networks missing from its table go to the Internet? [MCQ]
A. ipv6 route ::/0 serial 0/0/0
B. ip route 0.0.0.0 0.0.0.0 serial 0/1/1
C. ipv6 route ::1/0 serial 0/1/1
D. ipv6 route ::/0 serial 0/1/1
Answer: D
Explanation: The IPv6 default route is ::/0 and must point out the Internet link, serial 0/1/1. B is the IPv4 default route.

119. Users lose Internet access on and off every afternoon. What should be checked? [MCQ]
A. Whether static routes to all internal networks plus a default route are needed
B. That no edge router has a default route
C. Whether a floating static route to that network is needed
D. The default route's traffic statistics, for oversaturation
Answer: D
Explanation: Trouble that comes and goes at the same busy time each day points to a link being overloaded, so look at the traffic on the default route's link.

120. A frame enters a switch, and its source MAC address is already in the table but listed on a different port. What does the switch do? [MCQ]
A. Clears its entire MAC address table
B. Replaces the old entry with the port the frame just came in on
C. Only refreshes the entry's timer
D. Forwards the frame out the port in the table
Answer: B
Explanation: The device has moved, so the switch updates the entry to the newer port. The timer is only refreshed when the address shows up on the same port.

121. Why would an administrator use a WLAN controller (WLC)? [MCQ]
A. To configure and manage many APs and WLANs centrally, as a group
B. To encrypt wireless traffic for privacy and integrity
C. To give time-sensitive applications priority
D. To reduce interference from devices such as microwave ovens
Answer: A
Explanation: A WLC manages lightweight APs over CAPWAP, so WLANs and settings are configured once and pushed to every AP. Encryption and QoS are WLAN settings, not the reason for a controller.

122. A new Layer 3 switch is being set up to route between VLANs. Which three of these are configuration steps for it? (Choose three.) [Multi]
A. Creating SVI interfaces
B. Adjusting the route metric
C. Enabling IP routing
D. Assigning ports to VLANs
E. Deleting the default VLAN
F. Putting the ports in the native VLAN
G. Modifying the default VLAN
H. Establishing adjacencies
Answer: A, C, D
Explanation: The steps are: create the VLANs, assign ports to them, create an SVI for each VLAN, enable ip routing, and make the port to the router a routed port with no switchport.

123. Which three statements about duplex and speed on Cisco 2960 switches are true? (Choose three.) [Multi]
A. A failed autonegotiation can cause connectivity problems
B. At 1000 Mb/s, the ports run in full-duplex mode
C. Each port's duplex and speed can be set by hand
D. Turning on autonegotiation on a hub prevents speed mismatches with the switch
E. By default the speed is 100 Mb/s and duplex is autonegotiated
F. Autonegotiation is off by default
Answer: A, B, C
Explanation: Ports default to auto for both speed and duplex, and a failed negotiation can leave a duplex mismatch. Gigabit runs full duplex only. speed and duplex can be set per interface.

124. R1 is configured for router-on-a-stick between VLAN 10 and VLAN 20: G0/0.10 has encapsulation dot1q 10 and its address, and G0/0.20 has its address but encapsulation dot1q 10 as well, which IOS rejected. Devices in the two VLANs cannot communicate. What is the cause? [MCQ]
A. Gi0/0 should be configured as a trunk port
B. One subinterface's encapsulation is misconfigured
C. Each subinterface needs a no shutdown command
D. The subinterface numbering is wrong
Answer: B
Explanation: Each subinterface needs encapsulation dot1q with its own VLAN ID. G0/0.20 must use encapsulation dot1q 20. Router interfaces cannot be made trunks with switchport commands.

125. An admin uses spanning-tree portfast bpduguard default in global configuration, but BPDU guard is not active on every access port. Why? [MCQ]
A. BPDU guard has to be turned on in interface configuration mode
B. Ports with root guard cannot also have BPDU guard
C. The access ports are in different VLANs
D. PortFast is not configured on all access ports
Answer: D
Explanation: The global command only turns on BPDU guard for ports that have PortFast. Ports without PortFast are left out.

126. Which two spanning tree protocols can cause poor traffic paths because they run only one spanning tree instance for the whole bridged network? (Choose two.) [Multi]
A. MSTP
B. RSTP
C. Rapid PVST+
D. PVST+
E. STP
Answer: B, E
Explanation: 802.1D STP and 802.1w RSTP build one common tree for all VLANs, so every VLAN has the same blocked links and no load sharing. PVST+, Rapid PVST+ and MSTP allow several instances.

127. R1's LAN interface is configured with ipv6 nd managed-config-flag, and a DHCPv6 pool with an address prefix is applied to it. Which global unicast address assignment method is the admin setting up? [MCQ]
A. stateful
B. stateless
C. manual configuration
D. SLAAC
Answer: A
Explanation: ipv6 nd managed-config-flag sets the M flag to 1, telling hosts to get their address and other settings from a stateful DHCPv6 server.

128. A WLC and five APs use CAPWAP with DTLS to protect the control plane, but testing shows the data traffic between the WLC and the APs is in plain text. What is the most likely reason? [MCQ]
A. DTLS only authenticates and never encrypts traffic between the WLC and an AP
B. DTLS is on by default for the CAPWAP control channel but off by default for the data channel
C. DTLS only protects the link between an AP and a wireless client
D. Each AP needs a DTLS license before data encryption can be turned on
Answer: B
Explanation: CAPWAP encrypts its control messages with DTLS by default. Data channel encryption is optional and has to be turned on separately.

129. A new switch at a remote office must receive VLAN updates from the VTP domain, but local technicians must not be able to add VLANs on it. Which two steps configure VTP on it? (Choose two.) [Multi]
A. Configure the new switch as a VTP client
B. Configure the existing VTP domain name on the new switch
C. Give the new switch an IP address
D. Put every port on both switches in access mode
E. Turn on VTP pruning
Answer: A, B
Explanation: A client in the same domain learns the VLANs from the server and cannot create, change or delete them itself. It also needs a trunk to the domain to receive the updates.

130. Power has just come back. On SW1, Fa0/1 and Fa0/2 connect PCs in VLAN 10, Fa0/3 is a trunk to SW2, Fa0/4 connects a PC in VLAN 20, and PC3 is on Fa0/6 in VLAN 10. PC3 broadcasts a DHCPv4 request. Out which ports does SW1 send it? [MCQ]
A. Fa0/1, Fa0/2 and Fa0/3 only
B. Fa0/1, Fa0/2, Fa0/3 and Fa0/4
C. Fa0/1 only
D. Fa0/1, Fa0/2 and Fa0/4 only
E. Fa0/1 and Fa0/2 only
Answer: A
Explanation: A broadcast is flooded to every port in its VLAN, trunks carrying that VLAN included, except the port it came in on. Fa0/4 is in VLAN 20, so it is left out.

131. What does a switch do when a frame arrives whose source MAC address is not in its MAC address table? [MCQ]
A. Forwards the frame out the port in the table
B. Floods the frame out every port except the incoming one
C. Records the source MAC against the port the frame came in on
D. Adds the destination MAC address and the ingress port to the table
E. Adds the destination MAC address and the egress port to the table
Answer: C
Explanation: Learning always uses the source address: the switch records the new MAC against the port it arrived on. Where the frame goes next depends on its destination.
`;
