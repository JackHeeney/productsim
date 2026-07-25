import pygame
import sys
import random

pygame.init()

WIDTH, HEIGHT = 800, 600
TILE_SIZE = 32
PLAYER_SPEED = 5

BLACK = (0, 0, 0)
GREEN = (0, 180, 0)
BLUE = (50, 100, 200)
YELLOW = (255, 220, 0)
WHITE = (255, 255, 255)

screen = pygame.display.set_mode((WIDTH, HEIGHT))
pygame.display.set_caption("ProductSim - 8-Bit PM Adventure")
clock = pygame.time.Clock()
font = pygame.font.Font(None, 36)
small_font = pygame.font.Font(None, 24)

class Player(pygame.sprite.Sprite):
    def __init__(self):
        super().__init__()
        self.image = pygame.Surface((TILE_SIZE, TILE_SIZE))
        self.image.fill(YELLOW)
        pygame.draw.rect(self.image, BLUE, (8, 8, 16, 16))
        self.rect = self.image.get_rect()
        self.rect.x = WIDTH // 2 - 100
        self.rect.y = HEIGHT // 2
        self.xp = 0
        self.level = 1
        self.energy = 100

    def move(self, dx, dy):
        self.rect.x += dx * PLAYER_SPEED
        self.rect.y += dy * PLAYER_SPEED
        self.rect.x = max(0, min(self.rect.x, WIDTH - TILE_SIZE))
        self.rect.y = max(0, min(self.rect.y, HEIGHT - TILE_SIZE))

    def gain_xp(self, amount):
        self.xp += amount
        if self.xp >= self.level * 50:
            self.level += 1
            self.energy = min(100, self.energy + 20)
            print(f"🎉 Level Up! You are now a stronger PM - Level {self.level}")

player = Player()

npcs = [
    {"name": "Product Lead", "x": 200, "y": 150, "dialog": "Solid evidence work! +XP for discovery skills."},
    {"name": "Stakeholder", "x": 500, "y": 300, "dialog": "We need this launched ASAP... Trade-off noted."},
    {"name": "Engineer", "x": 350, "y": 400, "dialog": "Good prioritisation reduces tech debt."}
]

def draw_world():
    screen.fill(GREEN)
    pygame.draw.rect(screen, BLUE, (100, 100, 600, 20))
    for npc in npcs:
        pygame.draw.rect(screen, (200, 100, 0), (npc["x"], npc["y"], TILE_SIZE, TILE_SIZE))
        text = small_font.render(npc["name"][0], True, WHITE)
        screen.blit(text, (npc["x"] + 8, npc["y"] - 20))
    screen.blit(player.image, player.rect)

def check_interaction():
    for npc in npcs:
        if abs(player.rect.x - npc["x"]) < TILE_SIZE * 1.5 and abs(player.rect.y - npc["y"]) < TILE_SIZE * 1.5:
            return npc
    return None

running = True
message = ""
message_timer = 0

while running:
    for event in pygame.event.get():
        if event.type == pygame.QUIT:
            running = False
        if event.type == pygame.KEYDOWN and event.key == pygame.K_e:
            npc = check_interaction()
            if npc:
                message = f"{npc['name']}: {npc['dialog']}"
                player.gain_xp(25)
                player.energy = max(10, player.energy - 8)
                message_timer = 150

    keys = pygame.key.get_pressed()
    dx = dy = 0
    if keys[pygame.K_LEFT] or keys[pygame.K_a]: dx = -1
    if keys[pygame.K_RIGHT] or keys[pygame.K_d]: dx = 1
    if keys[pygame.K_UP] or keys[pygame.K_w]: dy = -1
    if keys[pygame.K_DOWN] or keys[pygame.K_s]: dy = 1
    if dx or dy:
        player.move(dx, dy)

    draw_world()

    hud = font.render(f"PM Level: {player.level} | XP: {player.xp} | Energy: {player.energy}", True, WHITE)
    screen.blit(hud, (10, 10))
    
    if message and message_timer > 0:
        msg_surf = small_font.render(message, True, YELLOW)
        screen.blit(msg_surf, (40, HEIGHT - 60))
        message_timer -= 1

    pygame.display.flip()
    clock.tick(60)

pygame.quit()
sys.exit()