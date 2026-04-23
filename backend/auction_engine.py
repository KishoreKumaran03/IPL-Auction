def calculate_next_bid(current_bid: float, base_price: float) -> float:
    """
    If the current_bid is 0, the next bid is the base_price.
    Logic:
    < ₹5Cr (50,000,000): increments of ₹20L (2,000,000).
    >= ₹5Cr: increments of ₹50L (5,000,000).
    """
    if current_bid == 0:
        return base_price
    
    if current_bid < 50000000:
        return current_bid + 2000000
    else:
        return current_bid + 5000000

class AuctionState:
    def __init__(self):
        self.active_player_id = None
        self.highest_bid = 0.0
        self.highest_bid_team_id = None
        
    def set_active_player(self, player_id: int, current_bid: float):
        self.active_player_id = player_id
        self.highest_bid = current_bid
        self.highest_bid_team_id = None

    def reset(self):
        self.active_player_id = None
        self.highest_bid = 0.0
        self.highest_bid_team_id = None

auction_state = AuctionState()
