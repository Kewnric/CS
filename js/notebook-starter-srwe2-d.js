/* ============================================================
   NOTEBOOK-STARTER-SRWE2-D.JS — CCNA 2 SRWE final exam pack, part D (132-174)
   ------------------------------------------------------------
   The pack is four data files (-a 1-44, -b 45-88, -c 89-131, -d 132-174)
   joined by notebook-starter.js into one 174-question section. Same import
   format as notebook-starter-srwe.js.

   One question per item of the public CCNA 2 v7 "final exam answers full"
   list, in its numbering, so the numbers line up with it. Each is written in
   our own words: our own question text, scenarios and explanations, and
   answer options reworded, while commands, protocol and feature names,
   numbers and every correct answer stay as the exam has them. That list skips
   22 and 137, so those two are questions of our own. Exhibits are written
   into the question as text, with our own addresses.
   ============================================================ */
const NB_STARTER_SRWE2_D = `
132. Employees cannot reach the servers on one of the internal networks. What should be checked first? [MCQ]
A. Use show ip interface brief to see whether an interface is down
B. Make sure no edge router has a default route
C. Create static routes to every internal network and a default route
D. Check the default route's statistics for oversaturation
Answer: A
Explanation: Losing one internal network suggests the interface or link toward it is down. show ip interface brief shows every interface's status and protocol at a glance.

133. What does the global command ip dhcp snooping do on a switch? [MCQ]
A. Turns on DHCP snooping for the whole switch
B. Turns on PortFast for the whole switch
C. Stops DTP negotiation on trunk ports
D. Makes a link a trunk by hand
Answer: A
Explanation: ip dhcp snooping enables the feature globally. It still has to be enabled per VLAN (ip dhcp snooping vlan) and the uplink to the real server trusted.

134. An administrator sees large numbers of packets being dropped on one branch router. What should be checked? [MCQ]
A. Whether static routes to all internal networks plus a default route are needed
B. Whether extra static routes with an AD of 1 should be added
C. The default route's statistics for oversaturation
D. The routing table, for a missing static route
Answer: D
Explanation: A router drops packets it has no route for. If a needed static route is missing and there is no default route, traffic for that network is discarded.

135. Which two switch characteristics help relieve network congestion? (Choose two.) [Multi]
A. Fast internal switching
B. Large frame buffers
C. Store-and-forward switching
D. Low port density
E. Frame check sequence (FCS) checking
Answer: A, B
Explanation: High-speed internal switching moves frames through quickly, and big buffers hold frames during bursts instead of dropping them. FCS checking and store-and-forward add delay rather than remove it.

136. What happens when two or more switches are connected together? [MCQ]
A. There are more broadcast domains
B. The broadcast domain gets bigger
C. There are fewer collision domains
D. The collision domain gets bigger
Answer: B
Explanation: Switches forward broadcasts to each other, so the broadcast domain grows, and every new port adds a collision domain. Only routers add broadcast domains.

137. Which command shows, for each trunk on a switch, its native VLAN and the VLANs it allows and actively carries? [MCQ]
A. show interfaces trunk
B. show vlan brief
C. show mac address-table
D. show ip interface brief
Answer: A
Explanation: show interfaces trunk lists each trunk's mode, encapsulation, native VLAN and the allowed and active VLANs. show vlan brief lists access port membership and leaves trunks out.

138. Branch users could reach a site in the morning but have had no connection to it since lunchtime. What should be checked? [MCQ]
A. That the static route to the server is in the routing table
B. Whether an interface is down, with show ip interface brief
C. The floating static route's configuration, adjusting its AD
D. Whether a floating static route to that network is needed
Answer: A
Explanation: A static route leaves the table when its exit interface or next hop becomes unusable. If the route to that site has gone, so has the connection.

139. What does the switchport port-security command do? [MCQ]
A. Learns addresses dynamically and saves them to the running configuration
B. Turns on port security for that interface
C. Turns on port security for the whole switch
D. Limits how many DHCP discovery messages per second the port accepts
Answer: B
Explanation: switchport port-security is an interface command that enables port security on that one port. A is sticky learning and D is ip dhcp snooping limit rate.

140. Why would an administrator use several lightweight APs for a WLAN? [MCQ]
A. To watch how the wireless network is performing
B. To give time-sensitive applications priority
C. So that the WLANs can be configured and managed as a group through a WLC
D. To keep unauthorized APs off the network
Answer: C
Explanation: Lightweight APs take their configuration from a WLC over CAPWAP, so one controller configures and manages all of them and their WLANs together.

141. PC-A and PC-B are both in VLAN 40 but on different switches. show interfaces trunk on the link between the switches lists Vlans allowed on trunk as 1,10,20,99. PC-A cannot reach PC-B. What is the problem? [MCQ]
A. The native VLAN should be VLAN 40
B. The native VLAN is being pruned from the link
C. The trunk was set with switchport nonegotiate
D. PC-A's VLAN is not in the trunk's allowed VLAN list
Answer: D
Explanation: Frames for VLAN 40 cannot cross a trunk that does not allow it. Add it with switchport trunk allowed vlan add 40.

142. Why would an administrator put RADIUS servers on a wireless network? [MCQ]
A. To manage several WLANs from one place
B. So that only authorized, authenticated users can get onto the WLAN
C. To configure and manage WLANs as a group through a WLC
D. To watch how the wireless network is performing
Answer: B
Explanation: With WPA2-Enterprise each user signs in with their own credentials, checked by the RADIUS server, which provides the AAA services.

143. What does the switchport mode access command do on a switch port? [MCQ]
A. Turns on BPDU guard for the port
B. Makes the link a trunk by hand
C. Disables an unused port
D. Disables DTP on a port that will not trunk
Answer: D
Explanation: It makes the port a permanent access (nontrunking) port, which stops it from negotiating a trunk with DTP.

144. A router is set up for stateless DHCPv6, but workstations get no DNS server information. Which two configuration lines should be checked? (Choose two.) [Multi]
A. A domain-name line in the ipv6 dhcp pool
B. A dns-server line in the ipv6 dhcp pool
C. ipv6 nd other-config-flag on the interface facing the LAN
D. An address prefix line in the ipv6 dhcp pool
E. ipv6 nd managed-config-flag on the interface facing the LAN
Answer: B, C
Explanation: The pool must hold the DNS server (dns-server), and the LAN interface must set the O flag (ipv6 nd other-config-flag) so hosts ask DHCPv6 for it. An address prefix and the M flag belong to stateful DHCPv6.

145. An administrator turns off the SSID broadcast on a new WLAN. What is that meant to achieve? [MCQ]
A. To keep outsiders scanning the area from finding the SSID
B. To manage several WLANs from one place
C. To configure and manage WLANs as a group through a WLC
D. To give time-sensitive applications priority
Answer: A
Explanation: A hidden SSID is left out of the AP's beacons, so it does not show up in a casual scan. It is a small extra, not real security.

146. R1 reaches R2's LAN 2001:db8:2::/64 through its S0/0/0 interface. The admin entered ipv6 route 2001:db8:2::/64 s0/0/1 on R1, and the network is still unreachable. What is wrong with the static route? [MCQ]
A. The next hop address is wrong
B. The interface is wrong
C. The destination network is wrong
D. The prefix length is wrong
Answer: B
Explanation: The route must point out R1's own exit interface toward R2, which is s0/0/0. The destination prefix is right.

147. A frame enters a switch with a unicast destination MAC address that is not in the MAC address table. What does the switch do? [MCQ]
A. Refreshes the timer for that entry
B. Resets the timers on every table entry
C. Replaces the old entry with the newer port
D. Floods the frame out every port except the incoming one
Answer: D
Explanation: With no entry for the destination, the switch cannot pick one port, so it floods the frame within the VLAN. The reply will teach it where that host is.

148. A junior technician adds a static route to a LAN router, and a traceroute to the new network then shows a wrong path and ends unreachable. What should be checked? [MCQ]
A. Whether a floating static route to that network is needed
B. The floating static route's configuration, adjusting its AD
C. The exit interface configured on the new static route
D. That the static route to the server is in the routing table
Answer: C
Explanation: The problem appeared right after the new route was added, and traffic leaves the wrong way, so the route's exit interface is the likely mistake.

149. What does the global command ip arp inspection vlan 10 do? [MCQ]
A. Sets the most MAC addresses a port may learn
B. Turns on DAI for VLAN 10, checking ARP against the DHCP snooping bindings
C. Turns on DHCP snooping for the whole switch
D. Turns on BPDU guard on all PortFast ports
Answer: B
Explanation: It enables Dynamic ARP Inspection for VLAN 10. DAI checks ARP on that VLAN's untrusted ports against the bindings DHCP snooping has built.

150. Which protocol manages trunk negotiation between switches? [MCQ]
A. VTP
B. EtherChannel
C. DTP
D. STP
Answer: C
Explanation: Dynamic Trunking Protocol negotiates whether a link between two Cisco switches becomes a trunk, based on each port's mode.

151. Why would an administrator apply WPA2 with AES to a WLAN? [MCQ]
A. To keep unauthorized APs off the network
B. To manage several WLANs from one place
C. To give time-sensitive applications priority
D. To give wireless traffic privacy and integrity through encryption
Answer: D
Explanation: AES encryption keeps captured wireless traffic unreadable (privacy), and WPA2's integrity check detects tampering.

152. LAN users cannot reach the company web server but can reach everything else. What should be checked? [MCQ]
A. That the old default route was removed from the edge routers
B. That the static route to the server is in the routing table
C. The floating static route's configuration, adjusting its AD
D. Whether a floating static route to that network is needed
Answer: B
Explanation: Only one destination fails, so look at the route that leads to it. If its static route is missing, nothing reaches the server.

153. Which IPv6 prefix is reserved for link-local communication? [MCQ]
A. 2001::/3
B. ff00::/8
C. fc00::/7
D. fe80::/10
Answer: D
Explanation: fe80::/10 addresses work only on the local link and are never routed. ff00::/8 is multicast and fc00::/7 is unique local.

154. What does ip dhcp snooping limit rate 6 do on a switch interface? [MCQ]
A. Shows the IP-to-MAC bindings for the switch's ports
B. Turns on port security for the whole switch
C. Limits the DHCP discovery messages the interface accepts to 6 per second
D. Learns addresses dynamically and saves them to the running configuration
Answer: C
Explanation: Rate limiting on untrusted ports blunts DHCP starvation attacks, which depend on sending floods of DHCPDISCOVER messages.

155. What is the point of changing an AP's default DHCP IPv4 address range? [MCQ]
A. To keep outsiders scanning the area from finding the SSID
B. To keep unauthorized APs off the network
C. So outsiders cannot use a well-known address range to intercept data or get onto the network
D. To reduce interference from devices such as microwave ovens
Answer: C
Explanation: Factory address ranges are published for every model. Using your own range removes an easy guess for an attacker.

156. What does ip arp inspection validate src-mac do on a switch? [MCQ]
A. Checks the source MAC in the Ethernet header against the sender MAC inside the ARP packet
B. Disables every trunk port
C. Shows the IP-to-MAC bindings for the switch's ports
D. Turns on PortFast for one interface
Answer: A
Explanation: It is an extra DAI check: an ARP packet whose Ethernet source MAC differs from the sender MAC written in the ARP body is dropped as spoofed.

157. Which Cisco proprietary protocol is enabled automatically on Catalyst 2960 switches? [MCQ]
A. DTP
B. STP
C. VTP
D. EtherChannel
Answer: A
Explanation: DTP runs by default on 2960 switch ports (dynamic auto), which is why ports should be set to access or trunk by hand.

158. Which address and prefix length are written in an IPv6 default static route? [MCQ]
A. ::/0
B. FF02::1/8
C. 0.0.0.0/0
D. ::1/128
Answer: A
Explanation: ::/0 means all zeros with a prefix length of 0, so every IPv6 address matches. 0.0.0.0/0 is the IPv4 version and ::1/128 is the loopback.

159. Which two statements describe Cisco Express Forwarding (CEF)? (Choose two.) [Multi]
A. Every packet goes to the control plane, where the CPU finds a matching routing table entry
B. It is the fastest forwarding method on Cisco routers and multilayer switches
C. The first packet's flow information is cached so later packets skip the CPU
D. Packets are forwarded using the FIB and an adjacency table
E. Every packet goes to the control plane, where the CPU searches the fast-switching cache
Answer: B, D
Explanation: CEF builds the FIB and the adjacency table ahead of time, so packets are forwarded without CPU lookups. A is process switching and C is fast switching.

160. In 802.1X port-based access control, what is the Cisco switch's role called? [MCQ]
A. agent
B. supplicant
C. authenticator
D. authentication server
Answer: C
Explanation: The client is the supplicant, the switch is the authenticator that relays EAP and controls the port, and the RADIUS server is the authentication server.

161. Which Cisco feature helps prevent ARP spoofing and ARP poisoning attacks? [MCQ]
A. Dynamic ARP Inspection
B. IP Source Guard
C. DHCP Snooping
D. Port Security
Answer: A
Explanation: DAI inspects ARP messages on untrusted ports and drops those whose IP-to-MAC pairing does not match a DHCP snooping binding.

162. What is an advantage of PVST+? [MCQ]
A. It chooses the best root bridge automatically
B. It uses less bandwidth than STP with one common tree (CST)
C. It needs fewer CPU cycles on every switch
D. It improves performance through load sharing
Answer: D
Explanation: With a tree per VLAN, different switches can be root for different VLANs, so redundant links carry traffic for some VLANs. The roots are set by hand, and it costs more CPU, not less.

163. Which protocol has a standby router take over packet forwarding if the active router fails? [MCQ]
A. EtherChannel
B. DTP
C. HSRP
D. VTP
Answer: C
Explanation: In an HSRP group the active router forwards for the virtual gateway, and the standby router takes over when it stops hearing the active router's hellos.

164. What does the show ip dhcp snooping binding command display? [MCQ]
A. It changes a trunk port to access mode
B. It checks the Ethernet source MAC against the sender MAC in ARP packets
C. It limits DHCP discovery messages per second on a port
D. The IP-to-MAC address bindings learned on the switch's ports
Answer: D
Explanation: The binding table lists each client's MAC address, leased IP address, lease time, VLAN and port, as recorded by DHCP snooping.

165. A frame enters a switch, and its source MAC address is already in the table on that same port. What does the switch do? [MCQ]
A. Forwards the frame out the port in the table
B. Refreshes the timer for that entry
C. Replaces the old entry with the newer port
D. Adds the destination MAC address and egress port to the table
Answer: B
Explanation: Nothing has changed, so the switch only resets the entry's aging timer and keeps it. Forwarding then depends on the destination address.

166. On a company LAN, every broadcast reaches 200 devices. How can the administrator reduce the number of devices that receive broadcasts? [MCQ]
A. Add switches so each one has fewer devices
B. Swap in switches with more ports each
C. Split the LAN into smaller LANs and route between them
D. Replace half the switches with hubs
Answer: C
Explanation: Routers stop broadcasts, so dividing the network into smaller LANs (subnets or VLANs) joined by routing makes each broadcast domain smaller.

167. What defines a host route on a Cisco router? [MCQ]
A. Every link-local address is placed in the table on its own as an IPv6 host route
B. A static route to one device's IPv4 address, with a /32 mask
C. Any route shown with the code C
D. An IPv6 static host route has to name the next router's interface type and number
Answer: B
Explanation: A host route matches a single address: a /32 mask for IPv4 or /128 for IPv6. Local host routes are marked L, not C.

168. What else is needed when an IPv6 static route uses a link-local next-hop address? [MCQ]
A. An administrative distance
B. The neighbor router's IP address
C. The network and mask on the neighbor's interface
D. The exit interface type and number
Answer: D
Explanation: The same link-local address can exist on every link, so the route must say which interface to use: a fully specified static route.

169. A small business's SOHO wireless router is set to WPA2. Which two authentication methods does WPA2 offer? (Choose two.) [Multi]
A. personal
B. AES
C. TKIP
D. WEP
E. enterprise
Answer: A, E
Explanation: WPA2 Personal uses a pre-shared key and WPA2 Enterprise uses 802.1X with a RADIUS server. AES and TKIP are encryption methods, not authentication methods.

170. Which mitigation stops rogue servers from giving clients false IPv6 configuration settings? [MCQ]
A. Turning on DHCPv6 Guard
B. Turning on RA Guard
C. Port security on edge ports
D. Disabling CDP on edge ports
Answer: A
Explanation: DHCPv6 Guard blocks DHCPv6 server replies that arrive on ports not allowed to have a server. RA Guard does the same job for rogue router advertisements.

171. A PC sends a Router Solicitation (RS) to an IPv6 router on its network. Which two pieces of information does the router send back? (Choose two.) [Multi]
A. The prefix length
B. A dotted-decimal subnet mask
C. The domain name
D. An administrative distance
E. The network prefix
F. A DNS server address
Answer: A, E
Explanation: The router answers with a Router Advertisement that carries the network prefix and its length, which the host uses to build its address and default gateway.

172. At a conference, a guest speaker's laptop shows no wireless networks at all, though everyone else is connected. In which mode must the access point be operating? [MCQ]
A. mixed
B. passive
C. active
D. open
Answer: C
Explanation: In active mode the AP is not advertising its SSID in beacons, so a client has to know the SSID and send a probe request for it. In passive mode the AP broadcasts beacons and the network would show up.

173. Which three values combine to form a bridge ID? (Choose three.) [Multi]
A. Extended system ID
B. Port cost
C. Management IP address
D. Bridge priority
E. MAC address
F. Port ID
Answer: A, D, E
Explanation: The bridge ID is the bridge priority plus the extended system ID (the VLAN number), followed by the switch's MAC address.

174. A network administrator wants to set a WPA2 policy on one particular WLAN from the Cisco 3504 WLC's Advanced > Summary page. Which tab should be used? [MCQ]
A. SECURITY
B. WIRELESS
C. WLANs
D. MANAGEMENT
Answer: C
Explanation: Each WLAN's settings, including its security policy, are opened from the WLANs tab by editing that WLAN.
`;
