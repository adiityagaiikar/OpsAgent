// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract VendorEscrow {
    
    // --- Data Structures ---
    
    enum OrderState { PENDING, DISPATCHED, DELIVERED, CANCELLED }

    struct Order {
        uint256 id;
        address buyer;           // The Business Owner
        address payable supplier; // The Vendor who gets paid
        uint256 totalAmount;     // Total ETH locked (e.g., 1.0 ETH)
        uint256 dispatchPayment; // The 10% released on dispatch (e.g., 0.1 ETH)
        OrderState state;
        string itemDetails;
        string trackingId;       // Proof of Dispatch
    }

    // --- State Variables ---
    mapping(uint256 => Order) public orders;
    address public agent; // The AI Agent

    // --- Events ---
    event OrderCreated(uint256 indexed orderId, address supplier, uint256 totalAmount);
    event OrderDispatched(uint256 indexed orderId, string trackingId, uint256 amountReleased);
    event OrderCompleted(uint256 indexed orderId, uint256 amountReleased);
    event OrderCancelled(uint256 indexed orderId);

    // --- Modifiers ---
    modifier onlyAgentOrBuyer(uint256 _orderId) {
        require(msg.sender == agent || msg.sender == orders[_orderId].buyer, "Not authorized");
        _;
    }

    modifier onlyAgentOrSupplier(uint256 _orderId) {
        require(msg.sender == agent || msg.sender == orders[_orderId].supplier, "Not authorized");
        _;
    }

    constructor() {
        agent = msg.sender;
    }

    // 1. CREATE ORDER: Buyer locks 100% of the money
    function createOrder(uint256 _orderId, address payable _supplier, string memory _details) external payable {
        require(msg.value > 0, "Payment must be greater than 0");
        require(orders[_orderId].totalAmount == 0, "Order ID already exists");

        // Calculate the 10% dispatch fee automatically
        uint256 _dispatchPayment = (msg.value * 10) / 100;

        orders[_orderId] = Order({
            id: _orderId,
            buyer: msg.sender,
            supplier: _supplier,
            totalAmount: msg.value,
            dispatchPayment: _dispatchPayment,
            state: OrderState.PENDING,
            itemDetails: _details,
            trackingId: ""
        });

        emit OrderCreated(_orderId, _supplier, msg.value);
    }

    // 2. MARK DISPATCHED: Supplier (or Agent) uploads Tracking ID -> Releases 10%
    function markDispatched(uint256 _orderId, string memory _trackingId) external onlyAgentOrSupplier(_orderId) {
        Order storage order = orders[_orderId];
        
        require(order.state == OrderState.PENDING, "Order not pending");
        require(bytes(_trackingId).length > 0, "Tracking ID required");

        // Update State
        order.state = OrderState.DISPATCHED;
        order.trackingId = _trackingId;

        // Release 10%
        (bool sent, ) = order.supplier.call{value: order.dispatchPayment}("");
        require(sent, "Failed to send dispatch payment");

        emit OrderDispatched(_orderId, _trackingId, order.dispatchPayment);
    }

    // 3. CONFIRM DELIVERY: AI Verifies Photo -> Releases Remaining 90%
    function confirmDelivery(uint256 _orderId) external onlyAgentOrBuyer(_orderId) {
        Order storage order = orders[_orderId];
        
        require(order.state == OrderState.DISPATCHED, "Order not dispatched yet");
        
        // Update State
        order.state = OrderState.DELIVERED;
        
        // Calculate remaining amount (Total - 10%)
        uint256 remaining = order.totalAmount - order.dispatchPayment;

        // Release 90%
        (bool sent, ) = order.supplier.call{value: remaining}("");
        require(sent, "Failed to send final payment");

        emit OrderCompleted(_orderId, remaining);
    }

    // 4. EMERGENCY REFUND: Returns remaining funds to Buyer
    function refundOrder(uint256 _orderId) external onlyAgentOrBuyer(_orderId) {
        Order storage order = orders[_orderId];
        require(order.state != OrderState.DELIVERED, "Order already complete");
        require(order.state != OrderState.CANCELLED, "Already cancelled");

        order.state = OrderState.CANCELLED;
        
        // Calculate what is left in the contract for this order
        uint256 refundAmount = address(this).balance; 
        // Note: In a real app, track exact balance per order. 
        // For hackathon, simpler logic: if dispatched, refund = 90%. If pending, refund = 100%.
        
        if (bytes(order.trackingId).length > 0) {
             // If already dispatched, only 90% is left to refund
             refundAmount = order.totalAmount - order.dispatchPayment;
        } else {
             // If never dispatched, refund 100%
             refundAmount = order.totalAmount;
        }

        payable(order.buyer).transfer(refundAmount);
        emit OrderCancelled(_orderId);
    }
}