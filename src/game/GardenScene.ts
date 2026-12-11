import Phaser from 'phaser';

export class GardenScene extends Phaser.Scene {
  constructor() {
    super('Garden');
  }

  create(): void {
    this.drawGarden();
    this.scale.on(Phaser.Scale.Events.RESIZE, this.drawGarden, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, this.drawGarden, this);
    });
  }

  private drawGarden(): void {
    this.tweens.killAll();
    this.children.removeAll(true);
    const { width, height } = this.scale;
    const ground = this.add.ellipse(width / 2, height * 0.84, width * 0.48, height * 0.24, 0x20314b, 0.58);
    ground.setDepth(0);

    const glow = this.add.circle(width / 2, height * 0.48, Math.min(width, height) * 0.25, 0x314766, 0.28);
    glow.setDepth(0);

    const pot = this.add.rectangle(width / 2, height * 0.72, 92, 48, 0xf4bb69, 0.95);
    pot.setStrokeStyle(4, 0x0b1220, 0.95);
    pot.setDepth(2);
    const rim = this.add.rectangle(width / 2, height * 0.62, 112, 13, 0xffd28b, 1);
    rim.setStrokeStyle(4, 0x0b1220, 0.95);
    rim.setDepth(3);

    const stem = this.add.rectangle(width / 2, height * 0.48, 8, 62, 0x4dd6a2, 1);
    stem.setAngle(-8);
    stem.setDepth(1);
    const bloom = this.add.circle(width / 2, height * 0.31, 19, 0xffd56a, 1);
    bloom.setStrokeStyle(4, 0x0b1220, 1);
    bloom.setDepth(3);
    for (const [dx, dy] of [[-17, 0], [17, 0], [0, -16], [0, 16]]) {
      const petal = this.add.circle(width / 2 + dx, height * 0.31 + dy, 11, 0xf28e9b, 1);
      petal.setStrokeStyle(3, 0x0b1220, 1);
      petal.setDepth(2);
    }
    const leaf = this.add.ellipse(width / 2 + 19, height * 0.51, 29, 14, 0x4dd6a2, 1);
    leaf.setAngle(-28);
    leaf.setStrokeStyle(3, 0x0b1220, 1);
    leaf.setDepth(2);

    const colors = [0xffd56a, 0x86d5ee, 0xf28e9b, 0xc5a5ff];
    for (let index = 0; index < 18; index += 1) {
      const x = 42 + ((index * 83) % Math.max(1, width - 84));
      const y = 24 + ((index * 47) % Math.max(1, height - 56));
      const radius = index % 5 === 0 ? 5 : 2 + (index % 3);
      const dot = this.add.circle(x, y, radius, colors[index % colors.length], 0.72);
      dot.setDepth(4);
      this.tweens.add({
        targets: dot,
        y: y - (8 + (index % 4) * 4),
        alpha: 0.34,
        duration: 1700 + index * 65,
        yoyo: true,
        repeat: -1,
        delay: index * 45,
        ease: 'Sine.inOut',
      });
    }
  }
}
