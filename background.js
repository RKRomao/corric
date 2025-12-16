class BackgroundAnimation {
    constructor() {
        this.canvas = document.createElement('canvas');
        document.body.insertBefore(this.canvas, document.body.firstChild);
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.maxParticles = 100;
        this.particleCount = 30;
        this.colors = ['#00ff88', '#00ccff', '#9933ff'];
        
        this.init();
        this.animate();
        window.addEventListener('resize', () => this.onResize());
    }

    init() {
        this.resize();
        this.createParticles();
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    createParticles() {
        for (let i = 0; i < this.particleCount; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                size: Math.random() * 2 + 1,
                color: this.colors[Math.floor(Math.random() * this.colors.length)],
                speedX: Math.random() * 2 - 1,
                speedY: Math.random() * 2 - 1,
                connections: []
            });
        }
    }

    onResize() {
        this.resize();
    }

    draw() {
        this.ctx.fillStyle = 'rgba(10, 15, 25, 0.1)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Atualizar e desenhar partículas
        for (let i = 0; i < this.particles.length; i++) {
            const p = this.particles[i];
            
            // Atualizar posição
            p.x += p.speedX;
            p.y += p.speedY;
            
            // Limites da tela
            if (p.x < 0 || p.x > this.canvas.width) p.speedX *= -1;
            if (p.y < 0 || p.y > this.canvas.height) p.speedY *= -1;
            
            // Desenhar partícula
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fillStyle = p.color;
            this.ctx.fill();
            
            // Resetar conexões
            p.connections = [];
            
            // Verificar conexões com outras partículas
            for (let j = i + 1; j < this.particles.length; j++) {
                const p2 = this.particles[j];
                const distance = Math.sqrt(
                    Math.pow(p.x - p2.x, 2) + 
                    Math.pow(p.y - p2.y, 2)
                );
                
                if (distance < 150) {
                    // Adicionar conexão
                    p.connections.push(p2);
                    
                    // Desenhar linha de conexão
                    this.ctx.beginPath();
                    this.ctx.strokeStyle = `rgba(0, 204, 255, ${1 - distance/150})`;
                    this.ctx.lineWidth = 0.5;
                    this.ctx.moveTo(p.x, p.y);
                    this.ctx.lineTo(p2.x, p2.y);
                    this.ctx.stroke();
                    
                    // Efeito de pulso nas partículas conectadas
                    if (distance < 100) {
                        p.size = Math.min(3, p.size + 0.05);
                        p2.size = Math.min(3, p2.size + 0.05);
                    }
                }
            }
            
            // Reduzir tamanho gradualmente
            p.size = Math.max(1, p.size * 0.99);
            
            // Ocasionalmente, mudar direção
            if (Math.random() < 0.01) {
                p.speedX += (Math.random() - 0.5) * 0.5;
                p.speedY += (Math.random() - 0.5) * 0.5;
                
                // Limitar velocidade
                const speed = Math.sqrt(p.speedX * p.speedX + p.speedY * p.speedY);
                const maxSpeed = 2;
                if (speed > maxSpeed) {
                    p.speedX = (p.speedX / speed) * maxSpeed;
                    p.speedY = (p.speedY / speed) * maxSpeed;
                }
            }
        }
        
        // Ocasionalmente adicionar ou remover partículas
        if (Math.random() < 0.02 && this.particles.length < this.maxParticles) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                size: Math.random() * 2 + 1,
                color: this.colors[Math.floor(Math.random() * this.colors.length)],
                speedX: Math.random() * 2 - 1,
                speedY: Math.random() * 2 - 1,
                connections: []
            });
        }
    }

    animate() {
        this.draw();
        requestAnimationFrame(() => this.animate());
    }
}

// Inicializar quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    new BackgroundAnimation();
});
